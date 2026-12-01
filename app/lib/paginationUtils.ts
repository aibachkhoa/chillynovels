export const NOVELS_PER_PAGE = 20;

export function getPaginationRange(currentPage: number, totalPages: number, delta: number = 2) {
  const range = [];
  const rangeWithDots = [];

  for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
    range.push(i);
  }

  if (currentPage - delta > 2) {
    rangeWithDots.push(1, '...');
  } else {
    rangeWithDots.push(1);
  }

  rangeWithDots.push(...range);

  if (currentPage + delta < totalPages - 1) {
    rangeWithDots.push('...', totalPages);
  } else {
    rangeWithDots.push(totalPages);
  }

  return rangeWithDots.filter((item, index, arr) => arr.indexOf(item) === index);
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function calculateGlobalIndex(currentPage: number, localIndex: number) {
  return (currentPage - 1) * NOVELS_PER_PAGE + localIndex;
}

export function generateRandomRating(min: number = 3.5, max: number = 5.0) {
  return (Math.random() * (max - min) + min).toFixed(1);
}

export function generateRandomViews(min: number = 1000, max: number = 100000) {
  return Math.floor(Math.random() * (max - min) + min);
}