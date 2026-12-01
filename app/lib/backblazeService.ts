// Backblaze B2 service for image handling
interface BackblazeConfig {
  applicationKeyId: string;
  applicationKey: string;
  bucketId: string;
  bucketName: string;
}

class BackblazeService {
  private config: BackblazeConfig;
  private authToken: string | null = null;
  private apiUrl: string | null = null;
  private downloadUrl: string | null = null;

  constructor() {
    this.config = {
      applicationKeyId: process.env.BACKBLAZE_APPLICATION_KEY_ID || '',
      applicationKey: process.env.BACKBLAZE_APPLICATION_KEY || '',
      bucketId: process.env.BACKBLAZE_BUCKET_IMAGE_ID || '',
      bucketName: 'chillynovels'
    };
  }

  // Set content bucket configuration
  private getContentConfig(): BackblazeConfig {
    return {
      applicationKeyId: process.env.BACKBLAZE_APPLICATION_KEY_ID || '',
      applicationKey: process.env.BACKBLAZE_APPLICATION_KEY || '',
      bucketId: process.env.BACKBLAZE_BUCKET_CONTENT_ID || '',
      bucketName: 'chillynovelsnovels'
    };
  }

  // Authenticate with Backblaze B2
  private async authenticate(): Promise<boolean> {
    try {
      if (!this.config.applicationKeyId || !this.config.applicationKey) {
        return false;
      }

      const credentials = btoa(`${this.config.applicationKeyId}:${this.config.applicationKey}`);
      const response = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
        headers: {
          'Authorization': `Basic ${credentials}`
        }
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      this.authToken = data.authorizationToken;
      this.apiUrl = data.apiUrl;
      this.downloadUrl = data.downloadUrl;
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get time-limited download authorization token
  private async getDownloadUrl(fileName: string, validDurationInSeconds: number): Promise<string | null> {
    try {
      if (!this.authToken || !this.apiUrl) {
        const authenticated = await this.authenticate();
        if (!authenticated) return null;
      }

      const response = await fetch(`${this.apiUrl}/b2api/v2/b2_get_download_authorization`, {
        method: 'POST',
        headers: {
          'Authorization': this.authToken!,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: this.config.bucketId,
          fileNamePrefix: '',
          validDurationInSeconds: validDurationInSeconds
        })
      });

      if (!response.ok) {
        return null;
      }

      const downloadData = await response.json();
      return downloadData.authorizationToken;
    } catch (error) {
      return null;
    }
  }

  // Get image URL (public bucket - no authentication needed)
  async getImageUrl(fileName: string, validDurationInSeconds: number = 3600): Promise<string | null> {
    try {
      // Authenticate once to get downloadUrl (needed to know which server to use)
      if (!this.downloadUrl) {
        const authenticated = await this.authenticate();
        if (!authenticated) return null;
      }

      // Normalize path separators (convert backslash to forward slash)
      const normalizedFileName = fileName.replace(/\\/g, '/');

      // Return public URL without authorization token (bucket is public)
      return `${this.downloadUrl}/file/${this.config.bucketName}/${normalizedFileName}`;
    } catch (error) {
      return null;
    }
  }

  // Check if file exists
  async fileExists(fileName: string): Promise<boolean> {
    try {
      if (!this.authToken || !this.apiUrl) {
        const authenticated = await this.authenticate();
        if (!authenticated) return false;
      }

      // Normalize path separators (convert backslash to forward slash)
      const normalizedFileName = fileName.replace(/\\/g, '/');

      const response = await fetch(`${this.apiUrl}/b2api/v2/b2_list_file_names`, {
        method: 'POST',
        headers: {
          'Authorization': this.authToken!,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: this.config.bucketId,
          startFileName: normalizedFileName,
          maxFileCount: 1
        })
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      return data.files && data.files.length > 0 && data.files[0].fileName === normalizedFileName;
    } catch (error) {
      return false;
    }
  }

  // Get file info
  async getFileInfo(fileName: string): Promise<any | null> {
    try {
      if (!this.authToken || !this.apiUrl) {
        const authenticated = await this.authenticate();
        if (!authenticated) return null;
      }

      // Normalize path separators (convert backslash to forward slash)
      const normalizedFileName = fileName.replace(/\\/g, '/');

      const response = await fetch(`${this.apiUrl}/b2api/v2/b2_list_file_names`, {
        method: 'POST',
        headers: {
          'Authorization': this.authToken!,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: this.config.bucketId,
          startFileName: normalizedFileName,
          maxFileCount: 1
        })
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      if (data.files && data.files.length > 0 && data.files[0].fileName === normalizedFileName) {
        return data.files[0];
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  // Upload file to Backblaze B2
  async uploadFile(fileName: string, buffer: Buffer, contentType: string): Promise<{ success: boolean; error?: string; fileId?: string }> {
    try {
      if (!this.authToken || !this.apiUrl) {
        const authenticated = await this.authenticate();
        if (!authenticated) {
          return { success: false, error: 'Authentication failed' };
        }
      }

      // Normalize path separators (convert backslash to forward slash)
      const normalizedFileName = fileName.replace(/\\/g, '/');

      // Get upload URL
      const uploadUrlResponse = await fetch(`${this.apiUrl}/b2api/v2/b2_get_upload_url`, {
        method: 'POST',
        headers: {
          'Authorization': this.authToken!,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: this.config.bucketId
        })
      });

      if (!uploadUrlResponse.ok) {
        return { success: false, error: 'Failed to get upload URL' };
      }

      const uploadData = await uploadUrlResponse.json();
      const uploadUrl = uploadData.uploadUrl;
      const uploadAuthToken = uploadData.authorizationToken;

      // Calculate SHA1 hash of the file content
      const crypto = require('crypto');
      const sha1Hash = crypto.createHash('sha1').update(buffer).digest('hex');

      // Upload the file
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': uploadAuthToken,
          'X-Bz-File-Name': normalizedFileName,
          'Content-Type': contentType,
          'X-Bz-Content-Sha1': sha1Hash,
          'Content-Length': buffer.length.toString()
        },
        body: buffer as any
      });

      if (!uploadResponse.ok) {
        return { success: false, error: 'Upload failed' };
      }

      const uploadResult = await uploadResponse.json();
      
      return {
        success: true,
        fileId: uploadResult.fileId
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed'
      };
    }
  }

  // Get content URL from chillynovelsnovels bucket
  async getContentUrl(hash: string, validDurationInSeconds: number = 3600): Promise<string | null> {
    try {
      // Try content bucket first
      const contentConfig = this.getContentConfig();
      
      if (!contentConfig.applicationKeyId || !contentConfig.applicationKey) {
        return null;
      }

      // Authenticate with content bucket
      const credentials = btoa(`${contentConfig.applicationKeyId}:${contentConfig.applicationKey}`);
      const authResponse = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
        headers: {
          'Authorization': `Basic ${credentials}`
        }
      });

      if (!authResponse.ok) {
        return null;
      }

      const authData = await authResponse.json();
      const contentAuthToken = authData.authorizationToken;
      const contentApiUrl = authData.apiUrl;
      const contentDownloadUrl = authData.downloadUrl;

      // Get download authorization for the hash file
      const downloadResponse = await fetch(`${contentApiUrl}/b2api/v2/b2_get_download_authorization`, {
        method: 'POST',
        headers: {
          'Authorization': contentAuthToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: contentConfig.bucketId,
          fileNamePrefix: hash,
          validDurationInSeconds: validDurationInSeconds
        })
      });

      if (!downloadResponse.ok) {
        return null;
      }

      const downloadData = await downloadResponse.json();
      const downloadAuthToken = downloadData.authorizationToken;

      // Return the authenticated download URL for the content file
      const finalUrl = `${contentDownloadUrl}/file/${contentConfig.bucketName}/${hash}`;
      return finalUrl;
    } catch (error) {
      // Fallback: try image bucket
      try {
        if (!this.authToken || !this.apiUrl) {
          const authenticated = await this.authenticate();
          if (!authenticated) return null;
        }

        const authToken = await this.getDownloadUrl(hash, validDurationInSeconds);
        if (!authToken) return null;

        return `${this.downloadUrl}/file/${this.config.bucketName}/${hash}?Authorization=${authToken}`;
      } catch (fallbackError) {
        return null;
      }
    }
  }

  // Get content directly from chillynovelsnovels bucket
  async getContent(hash: string): Promise<string | null> {
    try {
      const contentUrl = await this.getContentUrl(hash, 3600);
      
      if (!contentUrl) {
        return null;
      }

      const response = await fetch(contentUrl);
      
      if (!response.ok) {
        return null;
      }

      const content = await response.text();
      return content;
    } catch (error) {
      return null;
    }
  }

  // Upload content to chillynovelsnovels bucket
  async uploadContent(hash: string, content: string): Promise<{ success: boolean; error?: string }> {
    try {
      const contentConfig = this.getContentConfig();
      
      if (!contentConfig.applicationKeyId || !contentConfig.applicationKey) {
        return { success: false, error: 'Authentication configuration missing' };
      }

      // Authenticate with content bucket
      const credentials = btoa(`${contentConfig.applicationKeyId}:${contentConfig.applicationKey}`);
      const authResponse = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
        headers: {
          'Authorization': `Basic ${credentials}`
        }
      });

      if (!authResponse.ok) {
        return { success: false, error: 'Authentication failed' };
      }

      const authData = await authResponse.json();
      const contentAuthToken = authData.authorizationToken;
      const contentApiUrl = authData.apiUrl;

      // Get upload URL
      const uploadUrlResponse = await fetch(`${contentApiUrl}/b2api/v2/b2_get_upload_url`, {
        method: 'POST',
        headers: {
          'Authorization': contentAuthToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bucketId: contentConfig.bucketId
        })
      });

      if (!uploadUrlResponse.ok) {
        return { success: false, error: 'Failed to get upload URL' };
      }

      const uploadData = await uploadUrlResponse.json();
      const uploadUrl = uploadData.uploadUrl;
      const uploadAuthToken = uploadData.authorizationToken;

      // Convert content to buffer
      const buffer = Buffer.from(content, 'utf-8');

      // Calculate SHA1 hash of the content
      const crypto = require('crypto');
      const sha1Hash = crypto.createHash('sha1').update(buffer).digest('hex');

      // Upload the content file
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': uploadAuthToken,
          'X-Bz-File-Name': hash,
          'Content-Type': 'text/plain',
          'X-Bz-Content-Sha1': sha1Hash,
          'Content-Length': buffer.length.toString()
        },
        body: buffer
      });

      if (!uploadResponse.ok) {
        return { success: false, error: 'Upload failed' };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed'
      };
    }
  }
}

export const backblazeService = new BackblazeService();
