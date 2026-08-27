export const getYoutubeVideoId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const getGoogleDriveId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
};

export const getStreamableImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const ytId = getYoutubeVideoId(url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  const gdId = getGoogleDriveId(url);
  if (gdId) return `https://drive.google.com/uc?export=view&id=${gdId}`;
  return url;
};

export const getStreamableVideoUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const gdId = getGoogleDriveId(url);
  if (gdId) return `https://drive.google.com/uc?export=view&id=${gdId}`;
  return url;
};
