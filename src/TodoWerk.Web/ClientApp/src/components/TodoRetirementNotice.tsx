import { useState } from 'react';
import {
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
} from '@fluentui/react-components';
import { DismissButton } from './DismissButton';
import { OutOfFrameLink } from './HandbookLink';
import { formatDate } from './formatDate';

/**
 * Microsoft's own page on the change, which TodoWerk links to rather than retelling. The facts in
 * the sentence below are taken from it.
 */
export const todoRetirementUrl = 'https://support.microsoft.com/en-us/planner/to-do-to-planner';

/**
 * The day the To Do apps retire. Noon UTC, so that no time zone shows it as the 29th or the 1st.
 */
const retirementDate = '2027-06-30T12:00:00Z';

/** Remembered in this browser only, like every other dismissal (ADR-0009). */
const DISMISSED_KEY = 'todowerk.todo-retirement-notice.dismissed';

/**
 * Tells everybody who opens the Workbench that Microsoft is retiring the To Do apps and that their
 * tasks will not move to Planner on their own. TodoWerk works on To Do tasks, so this is news about
 * the ground the product stands on, and somebody should hear it from here before they hear it
 * nowhere.
 *
 * It states Microsoft's facts and links to Microsoft's page. It promises nothing about what
 * TodoWerk will do, because that is not decided.
 */
export function TodoRetirementNotice() {
  // Read once, for the same reason as the Licence banner: re-reading on every render would make the
  // bar flicker back while it is being dismissed.
  const [dismissed, setDismissed] = useState(readDismissed);

  if (dismissed) {
    return null;
  }

  const dismiss = () => {
    setDismissed(true);
    writeDismissed();
  };

  const date = formatDate(retirementDate);
  const retired = Date.now() >= Date.parse(retirementDate);

  return (
    <MessageBar intent="info">
      <MessageBarBody>
        <MessageBarTitle>{retired ? 'Microsoft To Do is retired' : 'Microsoft To Do is retiring'}</MessageBarTitle>
        {retired
          ? `Microsoft retired the To Do apps on ${date}. Your tasks did not move to Planner on their own.`
          : `Microsoft is retiring the To Do apps on ${date}. Your tasks will not move to Planner on their own.`}
      </MessageBarBody>
      <MessageBarActions containerAction={<DismissButton onClick={dismiss} />}>
        <OutOfFrameLink href={todoRetirementUrl}>Read Microsoft's announcement</OutOfFrameLink>
      </MessageBarActions>
    </MessageBar>
  );
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
}

function writeDismissed(): void {
  try {
    window.localStorage.setItem(DISMISSED_KEY, new Date().toISOString());
  } catch {
    // Dismissed for this page, back on the next load: better than a bar that cannot be dismissed.
  }
}
