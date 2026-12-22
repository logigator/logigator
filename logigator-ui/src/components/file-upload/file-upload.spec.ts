import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { LgFileUpload, LgFileSelectEvent } from './file-upload';

function setup(inputs: Record<string, unknown> = {}) {
  const f = TestBed.createComponent(LgFileUpload);
  f.componentRef.setInput('chooseLabel', 'Choose');
  f.componentRef.setInput('chooseIcon', 'ph ph-cloud-arrow-up');
  for (const [key, value] of Object.entries(inputs)) {
    f.componentRef.setInput(key, value);
  }
  f.detectChanges();
  const host = f.nativeElement as HTMLElement;
  const zone = host.querySelector('[role=button]') as HTMLElement;
  const input = host.querySelector('input[type=file]') as HTMLInputElement;
  const events: LgFileSelectEvent[] = [];
  f.componentInstance.onSelect.subscribe((e) => events.push(e));
  return { f, zone, input, events };
}

function dropEvent(files: File[]): Event {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  return event;
}

describe('LgFileUpload', () => {
  it('emits the selected files and resets the input', () => {
    const { input, events } = setup();
    const file = new File(['{}'], 'circuit.json', {
      type: 'application/json'
    });
    Object.defineProperty(input, 'files', {
      value: [file],
      configurable: true
    });
    input.dispatchEvent(new Event('change'));
    expect(events).toHaveLength(1);
    expect(events[0].files[0].name).toBe('circuit.json');
    expect(input.value).toBe('');
  });

  it('emits dropped files', () => {
    const { zone, events } = setup();
    const file = new File(['{}'], 'circuit.json', {
      type: 'application/json'
    });
    zone.dispatchEvent(dropEvent([file]));
    expect(events).toHaveLength(1);
    expect(events[0].files[0].name).toBe('circuit.json');
  });

  it('filters dropped files against accept and caps at fileLimit', () => {
    const { zone, events } = setup({
      accept: 'application/json',
      fileLimit: 1
    });
    const json = (name: string) =>
      new File(['{}'], name, { type: 'application/json' });
    zone.dispatchEvent(
      dropEvent([
        new File(['x'], 'notes.txt', { type: 'text/plain' }),
        json('a.json'),
        json('b.json')
      ])
    );
    expect(events).toHaveLength(1);
    expect(events[0].files.map((f) => f.name)).toEqual(['a.json']);
  });

  describe('the native picker filter', () => {
    const MAC_UA =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15';
    const IPHONE_UA =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1';

    afterEach(() => vi.unstubAllGlobals());

    function acceptWhenOpened(
      accept: string,
      device: { userAgent: string; platform: string; maxTouchPoints: number }
    ): string | undefined {
      const { zone, input } = setup({ accept });
      vi.stubGlobal('navigator', device);
      let opened: string | undefined;
      input.click = () => (opened = input.accept);
      zone.click();
      return opened;
    }

    const mac = { userAgent: MAC_UA, platform: 'MacIntel', maxTouchPoints: 0 };
    const ipad = { ...mac, maxTouchPoints: 5 };
    const iphone = {
      userAgent: IPHONE_UA,
      platform: 'iPhone',
      maxTouchPoints: 5
    };

    it('admits generic binary files on iOS when it names an extension', () => {
      const accept = 'application/json, .lgix';
      const widened = `${accept},application/octet-stream`;
      expect(acceptWhenOpened(accept, ipad)).toBe(widened);
      expect(acceptWhenOpened(accept, iphone)).toBe(widened);
      expect(acceptWhenOpened(accept, mac)).toBe(accept);
    });

    it('is kept on iOS when it names only MIME types', () => {
      expect(acceptWhenOpened('image/*', ipad)).toBe('image/*');
    });
  });

  it('highlights while a drag hovers the zone', () => {
    const { f, zone } = setup();
    const over = new Event('dragover', { cancelable: true });
    zone.dispatchEvent(over);
    f.detectChanges();
    expect(zone.className).toContain('border-primary');
    expect(over.defaultPrevented).toBe(true);

    zone.dispatchEvent(new Event('dragleave'));
    f.detectChanges();
    expect(zone.className).not.toContain('border-primary');
  });
});
