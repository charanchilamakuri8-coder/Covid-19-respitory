import React from 'react';
import htm from 'htm';

/**
 * Bound htm tagged template helper for zero-build-step React 18 components.
 */
export const html = htm.bind(React.createElement);
