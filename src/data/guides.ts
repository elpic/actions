export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { label?: string; content: string };
  /** Optional paragraph rendered after a code block. */
  after?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideResource {
  label: string;
  href: string;
  note?: string;
}

export interface GuideDef {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  updated: string;
  sections: GuideSection[];
  faq: GuideFaq[];
  actionSlugs: string[];
  resources?: GuideResource[];
  relatedGuides?: string[];
}

export const GUIDES: GuideDef[] = [
  {
    slug: "go-ci",
    title: "Go CI with GitHub Actions: test, lint, build, and security",
    metaTitle: "Go CI with GitHub Actions — reusable workflow guide",
    description:
      "Set up a Go CI pipeline with reusable GitHub Actions composite steps for tests and coverage, lint, build artifacts, integration tests, and security scans.",
    intro:
      "A complete Go pull-request pipeline built from elpic/actions composite steps. Each step handles checkout and tooling setup itself, so the workflow only declares the jobs you want to run.",
    updated: "2026-12-27",
    sections: [
      {
        heading: "A complete Go pull request workflow",
        paragraphs: [
          "This workflow runs five jobs on every pull request: test, lint, build, integration, and security. Each step is a composite action from elpic/actions, so there is no separate checkout or setup-go boilerplate.",
          "Every action checks out the repository and sets up its tooling internally. The setup input defaults to bash, which runs the task command directly; switch it to mise, node, just, or none when your project uses a task runner.",
        ],
        code: {
          label: ".github/workflows/integration.yml",
          content: `name: Integration
on:
  pull_request:
    branches: [main]

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

defaults:
  run:
    shell: bash

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: elpic/actions/integration/go/test@v2

  lint:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/go/lint@v2

  build:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/go/build@v2
        with:
          app-name: myapp

  integration:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    needs: [test, lint, build]
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: test
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
    steps:
      - uses: elpic/actions/integration/go/integration-tests@v2
        with:
          app-name: myapp

  security:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/go/security@v2`,
        },
      },
      {
        heading: "Tune tasks without rewriting the workflow",
        paragraphs: [
          "Every integration action exposes its task name as an input. Point the action at your own task and pick the setup method that matches how your repo runs commands.",
          "The Go Test action runs test-coverage-task (default test:coverage), uploads coverage.out, and comments the coverage difference against the main branch. Go Build uploads the binary as an artifact, and Go Integration Tests downloads it before running integration-task.",
        ],
        code: {
          label: "override inputs",
          content: `- uses: elpic/actions/integration/go/test@v2
  with:
    setup: mise
    test-coverage-task: test:unit:coverage
    timeout-minutes: 12

- uses: elpic/actions/integration/go/lint@v2
  with:
    setup: mise
    lint-task: lint:ci`,
        },
      },
      {
        heading: "Generate the workflow with Blueprint",
        paragraphs: [
          "The Go Integration template on templates.getbp.dev renders the same five-job workflow from a setup.bp blueprint. When a version or task changes, update the blueprint and re-render instead of editing workflow YAML by hand.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:actions/github/integration/go \\
  --output .github/workflows \\
  --var APP_NAME=myapp`,
        },
        after: [
          "Run blueprint check with the same variables in CI to catch drift between setup.bp and the committed workflow.",
        ],
      },
      {
        heading: "Pin a version and keep tags moving",
        paragraphs: [
          "Reference @v2 to follow the latest 2.x release, @v2.4 to follow a minor line, or an exact patch tag like @v2.4.0 for an immutable reference. The Update Major Tag utility moves the floating major and minor tags after each release.",
        ],
      },
    ],
    faq: [
      {
        q: "Do I need actions/checkout before these steps?",
        a: "No. Each composite action checks out the repository and sets up its tooling internally, so there is no checkout step to add.",
      },
      {
        q: "How does coverage comparison work?",
        a: "Go Test runs test-coverage-task (default test:coverage), reads coverage.out, uploads it as an artifact, and comments the coverage difference against the main branch when that coverage is available.",
      },
      {
        q: "Can I run only one of the jobs?",
        a: "Yes. Every action is independent. Keep the jobs you need and delete the rest, or call a single action from an existing job.",
      },
      {
        q: "What is the difference between @v2 and a pinned tag?",
        a: "@v2 floats to the latest v2.x release, while a tag like @v2.4.0 is immutable. Pin immutable tags for reproducibility and use Update Major Tag to move floating tags deliberately.",
      },
    ],
    actionSlugs: [
      "integration-go-test",
      "integration-go-lint",
      "integration-go-build",
      "integration-go-integration-tests",
      "integration-go-security",
      "utilities-update-major-tag",
    ],
    resources: [
      {
        label: "Go Integration workflow template",
        href: "https://templates.getbp.dev/templates/actions-github-integration-go",
        note: "Blueprint template that renders this five-job workflow from setup.bp.",
      },
      {
        label: "elpic/actions repository",
        href: "https://github.com/elpic/actions",
        note: "Source for every action, release tags, and examples.",
      },
    ],
    relatedGuides: ["python-ci", "node-ci", "docker-publish"],
  },
  {
    slug: "python-ci",
    title: "Python CI with GitHub Actions: pytest, lint, and security",
    metaTitle: "Python CI with GitHub Actions — pytest, ruff, mypy, security",
    description:
      "Build a Python CI pipeline with reusable GitHub Actions for pytest and coverage, ruff and mypy lint, integration tests, and bandit and safety security scans.",
    intro:
      "A pull-request pipeline for Python projects using elpic/actions integration steps. Jobs run in parallel, coverage is compared against the main branch, and lint and security checks stay in the same workflow.",
    updated: "2026-12-27",
    sections: [
      {
        heading: "A complete Python pull request workflow",
        paragraphs: [
          "The workflow below runs tests, lint, integration tests, and security checks on every pull request. Each step is a composite action that handles checkout and tooling setup internally.",
        ],
        code: {
          label: ".github/workflows/integration.yml",
          content: `name: Integration
on:
  pull_request:
    branches: [main]

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

defaults:
  run:
    shell: bash

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: elpic/actions/integration/python/test@v2

  lint:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/python/lint@v2

  integration:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: elpic/actions/integration/python/integration-tests@v2

  security:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/python/security@v2`,
        },
      },
      {
        heading: "Produce the coverage file pytest needs",
        paragraphs: [
          "Python Test runs test-coverage-task (default test:coverage), reads coverage.xml, and compares the result with the main branch. Configure that task to emit XML, for example with pytest --cov --cov-report=xml.",
          "Python Lint runs ruff plus mypy, and Python Security runs bandit plus safety through your chosen task runner. Set setup to mise, node, just, or bash depending on how your project wraps those commands.",
        ],
        code: {
          label: "task configuration",
          content: `# example mise tasks
[tasks."test:coverage"]
run = "pytest --cov=myapp --cov-report=xml"

[tasks.lint]
run = "ruff check . && mypy src"

[tasks.security]
run = "bandit -r src && safety check"`,
        },
      },
      {
        heading: "Pass environment variables to integration tests",
        paragraphs: [
          "Python Integration Tests accepts an env input with one KEY=VALUE pair per line. Pair it with a GitHub Actions service container when the tests need a database or broker.",
        ],
        code: {
          label: "integration job",
          content: `integration:
  runs-on: ubuntu-latest
  timeout-minutes: 15
  services:
    postgres:
      image: postgres:16
      env:
        POSTGRES_DB: test
        POSTGRES_PASSWORD: test
      ports:
        - 5432:5432
  steps:
    - uses: elpic/actions/integration/python/integration-tests@v2
      with:
        setup: mise
        integration-task: test:integration
        env: |
          DATABASE_URL=postgres://postgres:test@localhost:5432/test`,
        },
      },
      {
        heading: "Generate the workflow with Blueprint",
        paragraphs: [
          "The Python Integration template renders this workflow from a setup.bp blueprint, so task names and the actions version live in one place.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:actions/github/integration/python \\
  --output .github/workflows \\
  --var APP_NAME=myapp`,
        },
        after: [
          "Publishing a package after CI? The Python Package Publish template builds a wheel and publishes to PyPI with Trusted Publishing, GitHub Packages, or JFrog Artifactory.",
        ],
      },
    ],
    faq: [
      {
        q: "Do these actions run actions/checkout for me?",
        a: "Yes. Each composite action checks out the repository and sets up its tooling internally.",
      },
      {
        q: "Why is coverage missing from the test job?",
        a: "Python Test expects coverage.xml. Configure test-coverage-task to run pytest with --cov-report=xml so the action can read and compare coverage.",
      },
      {
        q: "Can I use ruff, mypy, bandit, and safety together?",
        a: "Yes. Python Lint runs your lint task (ruff and mypy by default) and Python Security runs your security task (bandit and safety by default). Override the task inputs to match your project.",
      },
      {
        q: "How do I publish to PyPI or GitHub Packages?",
        a: "Use delivery/python/build and delivery/python/publish. Python Publish supports PyPI Trusted Publishing via OIDC, GitHub Packages with GITHUB_TOKEN, and JFrog Artifactory with token inputs.",
      },
    ],
    actionSlugs: [
      "integration-python-test",
      "integration-python-lint",
      "integration-python-integration-tests",
      "integration-python-security",
      "delivery-python-build",
      "delivery-python-publish",
    ],
    resources: [
      {
        label: "Python Integration workflow template",
        href: "https://templates.getbp.dev/templates/actions-github-integration-python",
        note: "Blueprint template for the pytest, lint, integration, and security workflow.",
      },
      {
        label: "Python Package Publish template",
        href: "https://templates.getbp.dev/templates/actions-github-delivery-python",
        note: "Build and publish a wheel to PyPI, GitHub Packages, or JFrog.",
      },
      {
        label: "elpic/actions repository",
        href: "https://github.com/elpic/actions",
        note: "Source for every action and release tag.",
      },
    ],
    relatedGuides: ["go-ci", "node-ci", "docker-publish"],
  },
  {
    slug: "node-ci",
    title: "Node.js CI with GitHub Actions: test, lint, build, and audit",
    metaTitle: "Node.js CI with GitHub Actions — test, lint, build guide",
    description:
      "Set up Node.js or TypeScript CI with reusable GitHub Actions for Vitest coverage, ESLint and Prettier, build artifacts, integration tests, and npm audit.",
    intro:
      "A complete Node.js pull-request workflow built from elpic/actions integration steps. Use it for JavaScript or TypeScript projects that run npm scripts, with tests, lint, build, integration tests, and security loosely coupled as separate jobs.",
    updated: "2026-12-29",
    sections: [
      {
        heading: "A complete Node.js pull request workflow",
        paragraphs: [
          "The workflow runs five jobs on every pull request: test, lint, build, integration, and security. Each step is a composite action that checks out the repository and sets up its tooling internally.",
          "The examples use setup: node with Node.js 22, which runs your npm scripts on the runner. If your repository uses mise, just, or plain bash tasks, switch the setup input and task names to match your project.",
        ],
        code: {
          label: ".github/workflows/integration.yml",
          content: `name: Integration
on:
  pull_request:
    branches: [main]

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

defaults:
  run:
    shell: bash

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: elpic/actions/integration/node/test@v2
        with:
          setup: node
          node-version: "22"

  lint:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/node/lint@v2
        with:
          setup: node
          node-version: "22"

  build:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/node/build@v2
        with:
          setup: node
          node-version: "22"

  integration:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    needs: [test, lint, build]
    steps:
      - uses: elpic/actions/integration/node/integration-tests@v2
        with:
          setup: node
          node-version: "22"
          app-name: myapp

  security:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: elpic/actions/integration/node/security@v2
        with:
          setup: node
          node-version: "22"`,
        },
      },
      {
        heading: "Configure scripts and coverage",
        paragraphs: [
          "Node Test runs test-coverage-task (default test:coverage) and reads coverage/lcov.info, then compares the result with the main branch. A typical Vitest setup with coverage configured is all it takes.",
          "Node Lint delegates to your lint task (ESLint plus Prettier by default), Node Security runs your security task (npm audit by default), and Node Build runs your build task. Override the task names and Node version through the action inputs.",
        ],
        code: {
          label: "package.json scripts",
          content: `{
  "scripts": {
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint . && prettier --check .",
    "build": "tsc && vite build",
    "test:integration": "vitest run tests/integration",
    "security": "npm audit --audit-level=high"
  }
}`,
        },
      },
      {
        heading: "Pass environment variables to integration tests",
        paragraphs: [
          "Node Integration Tests accepts an env input with one KEY=VALUE pair per line, just like the Python integration action. Pair it with a service container or a local SQLite database for API tests.",
        ],
        code: {
          label: "integration job",
          content: `integration:
  runs-on: ubuntu-latest
  steps:
    - uses: elpic/actions/integration/node/integration-tests@v2
      with:
        setup: node
        node-version: "22"
        app-name: myapp
        integration-task: test:integration
        env: |
          NODE_ENV=test
          DATABASE_URL=file:./test.db`,
        },
      },
      {
        heading: "Generate the workflow with Blueprint",
        paragraphs: [
          "The Node Integration template on templates.getbp.dev renders this same five-job workflow from a setup.bp blueprint, so task names and the actions version live in one place.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:actions/github/integration/node \\
  --output .github/workflows \\
  --var APP_NAME=myapp`,
        },
        after: [
          "Update setup.bp and re-render when your task names change; blueprint check in CI catches drift between the blueprint and the committed workflow.",
        ],
      },
    ],
    faq: [
      {
        q: "Do I need actions/checkout before these steps?",
        a: "No. Each elpic/actions composite action checks out the repository and sets up its tooling internally.",
      },
      {
        q: "Which coverage file does Node Test read?",
        a: "Configure test-coverage-task (default test:coverage) to emit coverage/lcov.info, for example with Vitest coverage enabled. The action compares it against the main branch when coverage is available.",
      },
      {
        q: "Can I use pnpm, yarn, or Bun instead of npm?",
        a: "The setup: node option runs npm scripts and uses npm's artifact conventions. For other package managers, use setup: bash, mise, or just with task names that call your package manager directly.",
      },
      {
        q: "How do I pin a specific Node.js version?",
        a: "Set node-version in each step's inputs, for example 22, and keep it aligned with the Node version your blueprint or setup.bp declares.",
      },
    ],
    actionSlugs: [
      "integration-node-test",
      "integration-node-lint",
      "integration-node-build",
      "integration-node-integration-tests",
      "integration-node-security",
    ],
    resources: [
      {
        label: "Node Integration workflow template",
        href: "https://templates.getbp.dev/templates/actions-github-integration-node",
        note: "Blueprint template for the PR integration workflow.",
      },
      {
        label: "elpic/actions repository",
        href: "https://github.com/elpic/actions",
        note: "Source for every action and release tag.",
      },
    ],
    relatedGuides: ["go-ci", "python-ci", "docker-publish"],
  },
  {
    slug: "docker-publish",
    title: "Build and push Docker images with reusable GitHub Actions",
    metaTitle: "Docker build and push with reusable GitHub Actions",
    description:
      "Automate Docker builds, OCI image tags, and registry pushes with reusable GitHub Actions: login, Buildx caching, version tags, and optional Blueprint Dockerfiles.",
    intro:
      "Docker Publish builds a Dockerfile, generates OCI-compliant tags, and pushes the image to your registry. It replaces the usual copy-pasted docker/build-push-action block with one composite step.",
    updated: "2026-12-27",
    sections: [
      {
        heading: "Publish an image on every push",
        paragraphs: [
          "The workflow logs in to the registry, then calls Docker Publish. The action checks out the repository, configures Docker Buildx, generates tags, and pushes with GitHub Actions cache enabled.",
          "Docker Publish does not log in for you, so keep a docker/login-action step before it. For GHCR, use github.actor with GITHUB_TOKEN and grant packages: write.",
        ],
        code: {
          label: ".github/workflows/publish.yml",
          content: `name: Publish image
on:
  push:
    branches: [main]
    tags: ["v*"]

permissions:
  contents: read
  packages: write

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - uses: elpic/actions/delivery/docker/publish@v2
        with:
          app-name: my-org/myapp
          registry: ghcr.io
          dockerfile: Dockerfile
          build-context: .`,
        },
      },
      {
        heading: "What the action handles",
        bullets: [
          "Checks out the repository and configures Docker Buildx.",
          "Runs an optional mise build-task before the image build (useful for generated embeds or assets).",
          "Generates OCI tags from the short commit SHA, the sanitized branch name, and latest.",
          "Builds and pushes with docker/build-push-action using cache-from and cache-to type=gha.",
        ],
      },
      {
        heading: "Add release tags",
        paragraphs: [
          "additional-tags accepts a comma-separated list that is appended to the generated image references. Use it for static tags like latest or v1, or pass tags produced by docker/metadata-action for semver releases.",
          "The Generate OCI Tags utility can be used on its own when you need full semver tags for docker/build-push-action, such as v1.2.3, v1.2, and v1, and skips latest automatically for pre-release versions.",
        ],
        code: {
          label: "additional tags",
          content: `- uses: elpic/actions/delivery/docker/publish@v2
  with:
    app-name: my-org/myapp
    registry: ghcr.io
    additional-tags: latest,v1`,
        },
      },
      {
        heading: "Build from a Blueprint Dockerfile",
        paragraphs: [
          "The containers/python and containers/typescript templates on templates.getbp.dev render multi-stage production Dockerfiles and dev variants from setup.bp. Render one into your repo, then let Docker Publish build it on every push.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:containers/python \\
  --output . \\
  --var APP_NAME=myapp`,
        },
        after: [
          "The Python template uses uv with BuildKit cache mounts and a non-root runtime user. The TypeScript template builds with npm ci, copies dist plus production dependencies, and also runs as a non-root user.",
        ],
      },
      {
        heading: "Avoid Docker Hub rate limits",
        paragraphs: [
          "If your Dockerfiles pull from Docker Hub in CI, Mirror Docker Image pulls a source image once, pushes it to GHCR, and retags later runs from the mirror so pull limits do not break the build.",
        ],
      },
    ],
    faq: [
      {
        q: "Does Docker Publish log in to my registry?",
        a: "No. Add docker/login-action or an equivalent login step before it. For GHCR, grant packages: write and use GITHUB_TOKEN with github.actor.",
      },
      {
        q: "How are image tags generated?",
        a: "By default the action tags the image with the short commit SHA, the sanitized branch or tag name, and latest. additional-tags appends extra tags. Use Generate OCI Tags or docker/metadata-action for semver release tags.",
      },
      {
        q: "Can I build a Dockerfile in a subdirectory?",
        a: "Yes. Set dockerfile and build-context to the paths in your repository. app-name is the image name used with the registry prefix.",
      },
      {
        q: "Does the action cache Docker layers?",
        a: "Yes. It passes cache-from: type=gha and cache-to: type=gha,mode=max to docker/build-push-action, so layers are reused across workflow runs.",
      },
    ],
    actionSlugs: [
      "delivery-docker-publish",
      "utilities-generate-oci-tags",
      "utilities-docker-mirror",
    ],
    resources: [
      {
        label: "Python Container template",
        href: "https://templates.getbp.dev/templates/containers-python",
        note: "Multi-stage Python Dockerfile with uv, non-root user, and dev variant.",
      },
      {
        label: "TypeScript Container template",
        href: "https://templates.getbp.dev/templates/containers-typescript",
        note: "Multi-stage Node.js/TypeScript Dockerfile with production dependencies only.",
      },
      {
        label: "elpic/actions repository",
        href: "https://github.com/elpic/actions",
        note: "Source for every action and release tag.",
      },
    ],
    relatedGuides: ["go-ci", "python-ci", "node-ci"],
  },
];

export function getGuide(slug: string): GuideDef | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
