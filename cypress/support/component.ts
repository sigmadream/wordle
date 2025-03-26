import './commands'
import { mount } from 'cypress/vue'
import { addMatchImageSnapshotCommand } from '@simonsmith/cypress-image-snapshot/command'

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount
    }
  }
}

Cypress.Commands.add('mount', mount)
addMatchImageSnapshotCommand()
