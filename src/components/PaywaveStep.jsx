import '../css/index1.css';

function PaywaveStep(props) {
  return (
    <div className="step-item">
      <div className="step-num">{props.num}</div>
      <h3 className="step-title">{props.title}</h3>
      <p className="step-desc">{props.desc}</p>
    </div>
  );
}

export default PaywaveStep;