import './gradient-text.css';

export default function GradientText({ as: Tag = 'span', children }) {
  return <Tag className="v-grad">{children}</Tag>;
}
