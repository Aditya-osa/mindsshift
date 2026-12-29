import mindshiftLogo from '../assets/mindshift-logo.png';

export default function Mark() {
  return (
    <img
      src={mindshiftLogo}
      alt="MindShift Interactive"
      className="ms-mark"
      decoding="async"
      draggable="false"
    />
  );
}
