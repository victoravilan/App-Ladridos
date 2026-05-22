import './AdBanner.css';

const ads = [
  {
    imageUrl: '/banner/ladridos_banner_animado.webp',
    link: '/tiendas',
    alt: 'Banner publicitario de Ladridos',
    badge: 'Publicidad'
  },
  {
    imageUrl: '/images/logo%20ladridos.png',
    link: '/caninoteca',
    alt: 'Explora la Caninoteca',
    badge: 'Destacado',
    fallback: true
  }
];

export default function AdBanner({ variant = 'default' }) {
  const ad = ads[0];

  return (
    <div className={`ad-banner ${variant === 'compact' ? 'ad-banner-compact' : ''}`}>
      {ad.badge && <span className="ad-banner-badge">{ad.badge}</span>}
      <a href={ad.link} target="_blank" rel="noopener noreferrer">
        <img 
          src={ad.imageUrl} 
          alt={ad.alt} 
          className="ad-banner-image"
          onError={(e) => {
            if (ads[1]) {
              e.target.src = ads[1].imageUrl;
            }
          }}
        />
      </a>
    </div>
  );
}
