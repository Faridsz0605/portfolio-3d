import { useRef } from "react";

import Icon from "../components/Icon";
import { layerIcons } from "../content/icons";
import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Stack = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { stack } = t;

  return (
    <section id="stack" ref={ref} className="section rule">
      <div className="page">
        <h2 className="h-section" data-reveal>{stack.title}</h2>
        <p className="lede mt-6" data-reveal>{stack.intro}</p>

        <ul className="spine mt-16">
          {stack.layers.map((layer) => (
            <li key={layer.id} data-reveal>
              <Icon name={layerIcons[layer.id]} />
              <h3 className="self-end text-sm font-semibold md:self-center">{layer.name}</h3>
              {/* role="list": Safari drops the semantics of lists without markers. */}
              <ul role="list" className="commas self-start text-sm leading-7 text-muted md:self-center">
                {layer.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Stack;
