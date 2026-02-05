// Import named exports from CommonJS module
// With esModuleInterop: true, this should work without error
import { helper, format } from './utils';

const result = helper(21);
console.log(format(result));
