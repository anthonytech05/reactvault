import '../css/index1.css';

function PaywaveTestimonial(props) {
  return (
    <div className="testimonial-card">
      <div className="stars">{props.stars}</div>
      <p className="testimonial-text">"{props.text}"</p>
      <div className="testimonial-author">
        <div className="author-avatar" style={{ background: props.gradient }}>
          {props.initials}
        </div>
        <div>
          <div className="author-name">{props.name}</div>
          <div className="author-role">{props.role}</div>
        </div>
      </div>
    </div>
  );
}

export default PaywaveTestimonial;