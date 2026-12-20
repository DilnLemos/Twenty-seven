/** Reels reales de la tienda. Los mp4 y portadas viven en public/reels/. */
export const reels = [
  { id: 'todo-es-actuado', title: 'Todo es actuado, el jefe NO es así', url: 'https://www.instagram.com/reel/Dcbw9nhRvex/' },
  { id: 'companera-despistada', title: '¿Y tu compañera es despistada?', url: 'https://www.instagram.com/reel/DbeGeh1xLcZ/' },
  { id: 'video-viral', title: 'Así se hace un video viral', url: 'https://www.instagram.com/reel/DalTu64xeuG/' },
].map((r) => ({ ...r, video: `/reels/${r.id}.mp4`, poster: `/reels/${r.id}.webp` }));
