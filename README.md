# nod-validate

Validator CLI for [NOD Protocol](https://github.com/nod-protocol/nod-protocol) manifests.

Validates `nod.json` files against the official JSON Schema. Works with local files and remote URLs.

## Usage

### npx (no install)

```bash
npx nod-validate ./nod.json
npx nod-validate https://example.com
```

### Install globally

```bash
npm install -g nod-validate
nod-validate ./nod.json
```

### Programmatic

```javascript
import { validate, validateSource } from "nod-validate";

// Validate an object
const result = validate(myManifest);
console.log(result.valid);    // true or false
console.log(result.errors);   // array of error objects

// Validate from file or URL
const result2 = await validateSource("https://example.com");
```

## Options

```
nod-validate <file-or-url>     Validate a local file or remote URL
nod-validate https://example.com   Auto-checks /.well-known/nod.json

--json    Output results as JSON
--help    Show help
```

## Output

```
  Source: ./examples/ecommerce/minimal.json

  PASS  Manifest is valid NOD Protocol v1.0
```

```
  Source: ./bad-manifest.json

  FAIL  2 validation error(s):

    /business/type: must be equal to one of the allowed values
    (root): must have required property 'generated_at'
```

## License

MIT
