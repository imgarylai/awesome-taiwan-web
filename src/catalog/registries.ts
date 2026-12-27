/** 套件平台的顯示方式：安裝指令與套件頁網址。實際安裝檢查在 scripts/package-checkers.ts。 */
export const REGISTRIES = {
  npm: {
    label: 'npm',
    install: (name: string) => `npm install ${name}`,
    url: (name: string) => `https://www.npmjs.com/package/${name}`,
  },
  packagist: {
    label: 'Packagist',
    install: (name: string) => `composer require ${name}`,
    url: (name: string) => `https://packagist.org/packages/${name}`,
  },
  rubygems: {
    label: 'RubyGems',
    install: (name: string) => `gem install ${name}`,
    url: (name: string) => `https://rubygems.org/gems/${name}`,
  },
  pypi: {
    label: 'PyPI',
    install: (name: string) => `pip install ${name}`,
    url: (name: string) => `https://pypi.org/project/${name}/`,
  },
  go: {
    label: 'Go',
    install: (name: string) => `go get ${name}`,
    url: (name: string) => `https://pkg.go.dev/${name}`,
  },
} as const;

export type RegistryId = keyof typeof REGISTRIES;
