/// <reference types="vite/client" />
/// <reference types="react" />

declare module '*.css' {}

declare module 'aframe' {
  const AFRAME: any;
  export default AFRAME;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'a-scene': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        embedded?: boolean | string;
        'vr-mode-ui'?: string;
        loading?: string;
        [key: string]: any;
      };
      'a-assets': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        [key: string]: any;
      };
      'a-videosphere': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        rotation?: string;
        [key: string]: any;
      };
      'a-camera': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'look-controls'?: string;
        'wasd-controls'?: string;
        [key: string]: any;
      };
      'a-entity': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        camera?: boolean | string;
        'look-controls'?: string;
        position?: string;
        [key: string]: any;
      };
    }
  }
}

export {};
