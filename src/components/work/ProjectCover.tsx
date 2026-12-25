import { ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import type { Layer, Project } from "@/content/projects";
import { PEERS, type PeerId } from "@/content/objects";
import { Frame } from "@/components/artboard/Frame";
import { PAGE_CHANGE } from "@/components/ui/pageChange";

/** Whose layer each one is: the same three cursors that lay the home page out. */
const HOLDER: Record<Layer["name"], PeerId> = { Interface: "interface", API: "api", Data: "data" };

/**
 * A project's cover: the screen, lying on the project's own colour.
 *
 * Covers are presentation images - a laptop, a browser beside two phones - and fill the
 * 16:10 frame. A bare screenshot (`coverFrame`) is set in a browser window on the
 * project's colour instead, so it sits beside them as one of the set.
 *
 * With `layers` it is a stack: the screen in front, and behind it what the project runs on,
 * the API and then the data, in the site's three colours. Closed, it is the plain cover.
 * How far it is open, and which way it is turned, is CSS's to say (globals.css, "Stacks").
 *
 * One that `travels` is named after its project, so it moves from its card to the top of the
 * case study. The "next project" cover does not: home has a card of the same name, and the
 * browser would pair the two and leave a ghost of the card fading over the case study just
 * opened. Nor does any of them on the way from home to the Work page, where the page itself
 * is what moves.
 */
export function ProjectCover({
  project,
  sizes,
  eager = false,
  layers = false,
  travels = true,
}: {
  project: Project;
  sizes: string;
  eager?: boolean;
  layers?: boolean;
  travels?: boolean;
}) {
  const { cover } = project;
  const tone = { "--tone": cover.tone } as CSSProperties;
  const image = (
    <Image
      src={cover.src}
      alt=""
      width={cover.width}
      height={cover.height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className="cover__img"
    />
  );
  const screen =
    project.coverFrame === "browser" ? (
      <span className="cover__window">
        <span className="cover__bar">
          <i />
          <i />
          <i />
        </span>
        {image}
      </span>
    ) : (
      image
    );

  const card = layers ? (
    <span className="stack" style={tone}>
      <span className="stack__scene">
        {/* The furthest first, so the screen is painted last and closed it covers the rest. */}
        {project.layers
          .map((layer, depth) => (
            <span
              key={layer.name}
              className={`plate plate--${HOLDER[layer.name]}`}
              style={{ "--depth": depth, "--peer": PEERS[HOLDER[layer.name]].color } as CSSProperties}
            >
              {layer.name === "Interface" ? (
                <span className="cover">
                  {screen}
                  <span className="plate__strip">{layer.items.join(", ")}</span>
                </span>
              ) : (
                <span className="cover">
                  <span className="plate__name">{layer.name}</span>
                  <span className="plate__items">
                    {layer.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </span>
                </span>
              )}
              <Frame label={layer.name} />
            </span>
          ))
          .reverse()}
      </span>
    </span>
  ) : (
    <span className="cover" style={tone}>
      {screen}
    </span>
  );

  if (!travels) return card;
  return (
    <ViewTransition name={`cover-${project.slug}`} share={{ [PAGE_CHANGE]: "none", default: "cover-morph" }} default="none">
      {card}
    </ViewTransition>
  );
}
