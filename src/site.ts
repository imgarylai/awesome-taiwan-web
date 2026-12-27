export const SITE = {
  name: 'awesome-taiwan-web',
  title: '臺灣網站工具箱',
  tagline: '做臺灣網站會用到的開源工具和資料',
  repoUrl: 'https://github.com/imgarylai/awesome-taiwan-web',
  maintainer: { name: 'Gary Lai', github: 'imgarylai', url: 'https://github.com/imgarylai' },
} as const;

export const newIssueUrl = (template: 'submit.yml' | 'wish.yml') =>
  `${SITE.repoUrl}/issues/new?template=${template}`;
