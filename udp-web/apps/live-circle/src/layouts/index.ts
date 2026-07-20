const WujieLayout = () => import('./wujie-layout.vue');

const IFrameView = () => import('@udp/layouts').then((m) => m.IFrameView);

export { IFrameView, WujieLayout };
