import { ProductModel } from '../objects/ProductModel';
import { ConnectionLines } from '../objects/ConnectionLines';

/** Product + curved links. Poses are written by ExperienceController. */
export function AIMatching() {
  return (
    <>
      <ProductModel />
      <ConnectionLines />
    </>
  );
}
