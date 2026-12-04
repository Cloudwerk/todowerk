import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FluentProvider } from '@fluentui/react-components';
import { TodoRetirementNotice, todoRetirementUrl } from './TodoRetirementNotice';
import { TeamsHostProvider } from '../host';
import type { TeamsHost } from '../host';
import { cloudwerkLightTheme } from '../theme';

/**
 * The notice that Microsoft is retiring the To Do apps. What matters: it names the date, it links to
 * Microsoft's page in a way that leaves the Teams frame, it can be dismissed for good in this
 * browser, and it does not keep saying "is retiring" after the date.
 */
describe('TodoRetirementNotice', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it('names the retirement date and says tasks do not move on their own', () => {
    at('2026-12-04T12:00:00Z');
    show();

    expect(screen.getByText('Microsoft To Do is retiring')).toBeTruthy();
    const text = screen.getByText(/is retiring the To Do apps on/i).textContent ?? '';
    expect(text).toMatch(/2027/);
    expect(text).toMatch(/will not move to Planner on their own/);
  });

  it("links to Microsoft's announcement in a new tab in the browser", () => {
    show();

    const link = screen.getByRole('link', { name: /microsoft's announcement/i });
    expect(link.getAttribute('href')).toBe(todoRetirementUrl);
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it("opens Microsoft's announcement in the person's browser from the Teams tab", () => {
    const openInBrowser = vi.fn();
    show({ openInBrowser });

    fireEvent.click(screen.getByRole('link', { name: /microsoft's announcement/i }));

    expect(openInBrowser).toHaveBeenCalledWith(todoRetirementUrl);
  });

  it('stays dismissed in this browser after a reload', () => {
    const view = show();
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));

    expect(screen.queryByText(/To Do apps/i)).toBeNull();

    view.unmount();
    show();

    expect(screen.queryByText(/To Do apps/i)).toBeNull();
  });

  it('speaks in the past tense once the date has passed', () => {
    at('2027-07-01T08:00:00Z');
    show();

    expect(screen.getByText('Microsoft To Do is retired')).toBeTruthy();
    expect(screen.getByText(/retired the To Do apps on/i)).toBeTruthy();
    expect(screen.queryByText(/is retiring/i)).toBeNull();
  });
});

function at(iso: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(iso));
}

function show(teams?: Partial<TeamsHost>) {
  const inner = (
    <FluentProvider theme={cloudwerkLightTheme}>
      <TodoRetirementNotice />
    </FluentProvider>
  );

  return render(
    teams === undefined ? (
      inner
    ) : (
      <TeamsHostProvider
        host={{ openInBrowser: () => {}, authenticate: () => Promise.resolve(), ...teams }}
        onSessionEnded={() => {}}
      >
        {inner}
      </TeamsHostProvider>
    ),
  );
}
