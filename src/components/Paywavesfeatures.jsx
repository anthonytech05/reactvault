
function PaywaveFeature(props) {
  return (
    <div className="feature-card">
      <div className={`feature-icon ${props.iconColor}`}>{props.icon}</div>
      <h3 className="feature-title">{props.title}</h3>
      <p className="feature-desc">{props.desc}</p>
    </div>
  );
}

export default PaywaveFeature;