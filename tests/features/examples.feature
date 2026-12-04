@example
Feature: Examples: the reviewer's queue
  The setup project has signed you in as your seat's reviewer. These scenarios only read: they open your queue and
  your example case copy, and start no review, no processing and no decision.

  Scenario: The signed-in reviewer reaches the queue
    Given I open my queue
    Then the queue is loaded
    And the sign-out control is visible

  Scenario: The queue lists my example case copy
    Given I open my queue
    When the queue is loaded
    Then my example case copy is listed in the queue

  Scenario: I open my example case copy from its queue row
    Given I open my queue
    And the queue is loaded
    When I open my example case copy from its queue row
    Then the case details show the document pane
