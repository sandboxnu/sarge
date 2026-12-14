---
sidebar_position: 1
---

# Local Setup

This page walks through getting Sarge running locally for development.

## Prerequisites

- [Node](https://nodejs.org/en/download) (version 22, see `.nvmrc`)
- [PNPM](https://pnpm.io/installation)
- [Docker](https://docs.docker.com/desktop/)
- [Vercel CLI](https://vercel.com/docs/cli) (v54.14.2 or above) and access to the Sarge Vercel project

## Setup Steps

1. Clone the repository

    ```sh
    git clone https://github.com/sandboxnu/sarge.git
    cd sarge/
    ```

2. Install PNPM

    ```sh
    curl -fsSL https://get.pnpm.io/install.sh | sh -
    ```

3. Install project dependencies

    ```sh
    pnpm install
    ```

4. Install the Vercel CLI and link the project

    ```sh
    pnpm add -g vercel
    vc login
    vc link
    ```

    When linking, choose the team's scope and the existing Sarge project. This creates `.vercel/` and `.env.local`, both of which are gitignored.

    :::note
    You must be added to the Sarge Vercel project by project leadership before you can link it.
    :::

5. Set up the `.env` file

    ```sh
    # in the project's root directory
    mv .env.example .env
    ```

    :::note
    You must contact Sarge project leadership to retrieve project environment variables.
    :::

6. Run the application

    ```sh
    # with Docker Desktop open
    ./start.sh
    ```

    Sarge Web will be available at http://localhost:3000/

    Sarge WS will be available at ws://localhost:3000/api/ws

## WebSocket and Port Notes

The app runs with `vc dev` instead of `next dev` because the WebSocket route only works under the Vercel CLI.

Port 3000 must be free before running `./start.sh`. If it's in use, `vc dev` will pick a different port, and sign-in will fail with an "Invalid origin" error.
