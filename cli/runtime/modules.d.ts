declare module "virtual:deck" {
  import type { ComponentType, ReactNode } from "react";
  export const selectedDesign: import("./types").Design;
  export const design: string;
  export const pageCount: number;
  export default function Deck(props: {
    components: {
      SlidesMasterHost: ComponentType<{ master: string; pageIndex: string; children?: ReactNode }>;
    };
  }): ReactNode;
}
