import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../src/core/checkbox/checkbox';
import { FormField } from '../src/core/form-field/form-field';
import { Input } from '../src/core/input/input';
import { Radio, RadioGroup } from '../src/core/radio/radio';
import { Select } from '../src/core/select/select';
import { Slider } from '../src/core/slider/slider';
import { Switch } from '../src/core/switch/switch';
import { Textarea } from '../src/core/textarea/textarea';

describe('Form controls', () => {
  it('wires FormField context to Input, Textarea, and Select and passes axe', async () => {
    const { container } = render(
      <form>
        <FormField label="Usuario" hint="Público" required>
          <Input placeholder="masitasia" />
        </FormField>
        <FormField label="Bio" error="Demasiado corta">
          <Textarea />
        </FormField>
        <FormField label="Región">
          <Select options={[{ value: 'ar', label: 'Argentina' }]} />
        </FormField>
      </form>,
    );

    const userField = screen.getByLabelText(/Usuario/);
    expect(userField).toBeRequired();
    const bioField = screen.getByLabelText('Bio');
    expect(bioField).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Demasiado corta');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports Checkbox indeterminate, RadioGroup selection, Switch role, and Slider value updates', async () => {
    const user = userEvent.setup();
    const onRadio = vi.fn();
    const onSlide = vi.fn();
    const { container } = render(
      <div>
        <Checkbox label="Todo" indeterminate />
        <RadioGroup legend="Modo" defaultValue="a" onValueChange={onRadio}>
          <Radio value="a" label="Opción A" />
          <Radio value="b" label="Opción B" />
        </RadioGroup>
        <Switch label="Sonido" defaultChecked />
        <Slider label="Brillo" defaultValue={40} onValueChange={onSlide} />
      </div>,
    );

    const chk = screen.getByLabelText('Todo') as HTMLInputElement;
    expect(chk.indeterminate).toBe(true);

    await user.click(screen.getByLabelText('Opción B'));
    expect(onRadio).toHaveBeenCalledWith('b');

    expect(screen.getByRole('switch', { name: 'Sonido' })).toBeChecked();

    const slider = screen.getByRole('slider', { name: 'Brillo' });
    fireEvent.change(slider, { target: { value: '80' } });
    expect(onSlide).toHaveBeenCalledWith(80);

    expect(await axe(container)).toHaveNoViolations();
  });
});
