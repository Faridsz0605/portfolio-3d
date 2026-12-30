import { projectIcons } from "../content/icons";
import Icon from "./Icon";

/** A project's steps as a diagram. The connectors are CSS, so the list reads as plain text. */
const Pipeline = ({ id, steps, label }) => (
  <ol aria-label={label} className="flow">
    {steps.map((step, i) => (
      <li key={step}>
        <Icon name={projectIcons[id][i]} />
        <span>{step}</span>
      </li>
    ))}
  </ol>
);

export default Pipeline;
