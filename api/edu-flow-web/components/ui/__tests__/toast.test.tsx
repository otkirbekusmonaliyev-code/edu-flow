import { render, screen } from '@testing-library/react';
import Toast from '../toast';

describe('Toast Component', () => {
  it('renders message correctly', () => {
    render(
      <Toast
        message="Success!"
        type="success"
        onClose={() => {}}
      />
    );

    expect(screen.getByText('Success!')).toBeInTheDocument();
  });
});