export default function UrbanStayLoader() {
    return (
        <div className="urban-loader" role="status" aria-live="polite" aria-label="Preparing your comfortable stay">
            <div className="urban-loader-content">
                <div className="urban-loader-emblem" aria-hidden="true">
                    <div className="urban-loader-ring-static" />
                    <div className="urban-loader-ring" />
                    <svg className="urban-loader-logo" viewBox="730 218 712 802" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="urban-loader-gold" gradientUnits="userSpaceOnUse" x1="887" y1="345" x2="1432" y2="1010">
                                <stop offset="0" stopColor="#f7e08a" />
                                <stop offset=".5" stopColor="#d4af37" />
                                <stop offset="1" stopColor="#b8860b" />
                            </linearGradient>
                        </defs>
                        <path fill="#2b2118" d="M740 228 H882 C960 228 1030 268 1064 328 C940 366 854 480 854 622 V1010 H740 Z" />
                        <g fill="url(#urban-loader-gold)">
                            <path fillRule="evenodd" d="M887 1010 V617 A272.5 272.5 0 0 1 1432 617 V1010 H1399 V617 A239.5 239.5 0 0 0 920 617 V1010 Z" />
                            <rect x="1066" y="372" width="33" height="638" />
                            <rect x="887" y="977" width="212" height="33" />
                        </g>
                    </svg>
                </div>
                <p className="urban-loader-eyebrow">Residential hotel · Madurai</p>
                <h1 className="urban-loader-title">Urban <em>Stay</em></h1>
                <p className="urban-loader-tagline">Stay Smart. Stay Comfortable. Stay Urban.</p>
                <div className="urban-loader-progress" aria-hidden="true"><span /></div>
                <p className="urban-loader-message">Preparing your comfortable stay...</p>
            </div>
        </div>
    );
}