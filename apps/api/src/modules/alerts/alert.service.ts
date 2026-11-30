import * as alertRepository from './alert.repository.js'

export function listAlerts() {
  return alertRepository.findLowStock()
}