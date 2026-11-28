/** Global key listeners in levels must stay quiet while a modal dialog (e.g. How to play) covers the game. */
export function dialogIsOpen(): boolean {
  return document.querySelector('dialog[open]') !== null;
}
