const MailLogo = ({ size = 26, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    {/* Uniform Mail Squircle Badge */}
    <rect x="1" y="1" width="22" height="22" rx="5.5" fill="#EA4335" />
    
    {/* Crisp White Envelope */}
    <path
      d="M18.2 6.5H5.8c-.9 0-1.6.7-1.6 1.6v8.8c0 .9.7 1.6 1.6 1.6h12.4c.9 0 1.6-.7 1.6-1.6V8.1c0-.9-.7-1.6-1.6-1.6zm0 3.2l-6.2 3.9-6.2-3.9V8.1l6.2 3.9 6.2-3.9v1.6z"
      fill="#FFFFFF"
    />
  </svg>
);

export default MailLogo;
