interface CopyrightNoticeProps {
  novelTitle: string;
  author: string;
  className?: string;
}

export default function CopyrightNotice({ novelTitle, author, className = "" }: CopyrightNoticeProps) {
  return (
    <div className={`bg-amber-50 border border-amber-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="text-2xl">⚖️</div>
        <div>
          <h3 className="font-semibold text-amber-800 mb-2">Thông báo bản quyền</h3>
          <div className="text-sm text-amber-700 space-y-2">
            <p>
              <strong>Tác phẩm:</strong> "{novelTitle}" của tác giả <strong>{author}</strong>
            </p>
            <p>
              ChillyNovels cung cấp nội dung này với mục đích giáo dục và thảo luận văn học. 
              Chúng tôi tôn trọng quyền sở hữu trí tuệ và khuyến khích độc giả ủng hộ tác giả gốc.
            </p>
            <p>
              Nếu bạn là chủ sở hữu bản quyền và có thắc mắc, vui lòng 
              <a 
                href="mailto:contact@aibachkhoa.com" 
                className="text-amber-800 hover:text-amber-900 underline font-medium"
              >
                liên hệ với chúng tôi
              </a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
