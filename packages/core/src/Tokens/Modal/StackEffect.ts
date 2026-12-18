export interface ModalStackEffect {
  /**
   * Blurs the panel below while another one is open above it.
   */
  "blur": string;

  /**
   * Shrinks and moves the panel below, so its edge shows behind the new one.
   * Reads the `--bridge-stack-*` variables that the panel sets by its depth.
   */
  "cascade": string;

  /**
   * Leaves the panel below in place, under the backdrop of the new one.
   */
  "dim": string;

  /**
   * Fades the panel below out until the one above closes.
   */
  "hide": string;
}

export const stackEffectProps: ModalStackEffect = {
  "dim": "",
  "blur": "blur-xs",
  "hide": "opacity-0",
  "cascade":
    "origin-(--bridge-stack-origin) scale-x-(--bridge-stack-scale-x) scale-y-(--bridge-stack-scale-y) translate-x-(--bridge-stack-x) translate-y-(--bridge-stack-y)",
};
