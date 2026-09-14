const PhoneLogo = ({ size = 26, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    {/* Uniform Phone Squircle Badge */}
    <rect x="1" y="1" width="22" height="22" rx="5.5" fill="#FF6A00" />
    
    {/* Crisp White Phone Handset */}
    <path
      d="M7.4 11.2c1.2 2.3 3 4.1 5.3 5.3l1.8-1.8c.2-.2.5-.3.8-.2.9.3 1.9.5 2.9.5.4 0 .8.4.8.8v2.8c0 .4-.4.8-.8.8-7.5 0-13.6-6.1-13.6-13.6 0-.4.4-.8.8-.8H8.2c.4 0 .8.4.8.8 0 1 .2 2 .5 2.9.1.3 0 .6-.2.8l-1.9 1.9z"
      fill="#FFFFFF"
    />
  </svg>
);

export default PhoneLogo;
