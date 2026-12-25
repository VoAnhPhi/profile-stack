/**
 * The two photographs of Phi. To change one, put the new picture in its place here.
 * Earlier portraits are kept in docs/concepts/photos.
 */

import type { StaticImageData } from "next/image";
import face from "./face.webp";
import portrait from "./portrait.webp";

/**
 * The small round one that opens the home page: a square picture on white, the face in
 * the middle. The stylesheet gives the white its tint (`.hero__face`).
 */
export const FACE: StaticImageData = face;

/** The large one at the top of About, four wide by five tall. */
export const PORTRAIT: { image: StaticImageData; alt: string } = {
  image: portrait,
  alt: "Phi in a white T-shirt at a wooden café table, large green leaves behind, looking to one side",
};
