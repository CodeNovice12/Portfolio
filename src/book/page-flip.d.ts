/* A biblioteca não traz tipos: aqui está só o que usamos dela. */
declare module 'page-flip/dist/js/page-flip.module.js' {
  export interface PageFlipSettings {
    width: number;
    height: number;
    size: 'fixed' | 'stretch';
    usePortrait: boolean;
    showCover: boolean;
    autoSize: boolean;
    maxShadowOpacity: number;
    flippingTime: number;
    startPage: number;
  }

  export class PageFlip {
    constructor(host: HTMLElement, settings: Partial<PageFlipSettings>);
    on(event: 'flip', handler: (e: { data: number }) => void): this;
    loadFromHTML(pages: HTMLElement[]): void;
    turnToPage(page: number): void;
    flipNext(): void;
    flipPrev(): void;
    destroy(): void;
  }
}
