import { projectIcons } from "../content/icons";
import { stepStage, toneClass } from "../lib/stages";
import Icon from "./Icon";

/** A project's steps as a diagram. The connectors are CSS, so the list reads as plain text. */
const Pipeline = ({ id, steps, label }) => (
  <ol aria-label={label} className="flow panel">
    {steps.map((step, i) => (
      <li key={step} className={toneClass(stepStage(projectIcons[id], i))}>
        <Icon name={projectIcons[id][i]} />
        <span>{step}</span>
      </li>
    ))}
  </ol>
);

export default Pipeline;
