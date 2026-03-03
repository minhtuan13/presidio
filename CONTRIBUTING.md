# Contributing Guide

Thank you for your interest in contributing to Presidio Vietnamese Data Filter!

## Code of Conduct

- Be respectful and inclusive
- Focus on the code, not the person
- Help others learn and grow
- Report issues responsibly

## How to Contribute

### Reporting Issues

1. Check if the issue already exists
2. Use a clear, descriptive title
3. Provide detailed description
4. Include steps to reproduce
5. Provide environment details (OS, Python version, Docker, etc.)

### Suggesting Enhancements

1. Clearly describe the enhancement
2. Provide use cases and examples
3. List potential benefits
4. Consider performance impact

### Pull Requests

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Write/update tests
5. Update documentation
6. Commit: `git commit -am 'Add my feature'`
7. Push: `git push origin feature/my-feature`
8. Create Pull Request

## Development Setup

### Local Environment

```bash
# Clone repository
git clone <repository-url>
cd MS\ Data\ filter

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install development dependencies
pip install -r requirements.txt
pip install pytest black pylint mypy

# Download spaCy model
python -m spacy download vi_core_news_lg

# Copy env file
cp .env.example .env
```

### Development Workflow

```bash
# Run application with reload
python -m uvicorn app.main:app --reload

# Run tests
python examples.py
python test_api.py

# Code quality
black app/
pylint app/
mypy app/

# Or use Makefile
make run-dev
make test
make lint
make format
```

## Code Style

### Python Style Guide

- Follow PEP 8
- Use type hints throughout
- Max line length: 100 characters
- Use descriptive variable names
- Document public functions with docstrings

### Example

```python
def analyze_text(
    text: str,
    entities: Optional[List[str]] = None,
    threshold: float = 0.5
) -> List[Dict[str, Any]]:
    """
    Analyze text for sensitive entities.

    Args:
        text: Text to analyze
        entities: Entity types to detect
        threshold: Confidence threshold (0-1)

    Returns:
        List of detected entities with metadata

    Raises:
        ValueError: If text is too long
    """
    if len(text) > settings.MAX_TEXT_LENGTH:
        raise ValueError("Text exceeds maximum length")

    # Implementation
    pass
```

### Code Formatting

```bash
# Format code with black
black app/ examples.py test_api.py

# Format in PR
make format
```

## Adding New Features

### Example: Adding a New Entity Type

1. **Update recognizers.py:**
```python
class NewEntityRecognizer(PatternRecognizer):
    def __init__(self):
        patterns = [
            re.compile(r"your_pattern_here"),
        ]
        super().__init__(
            supported_entity="NEW_ENTITY",
            patterns=patterns,
            name="New Entity Recognizer"
        )

def get_vietnamese_recognizers() -> List[PatternRecognizer]:
    return [
        # ... existing recognizers
        NewEntityRecognizer(),
    ]
```

2. **Update config.py:**
```python
ENABLED_ENTITIES = [
    # ... existing
    "NEW_ENTITY"
]

OPERATOR_CONFIG = {
    # ... existing
    "NEW_ENTITY": {
        "type": "mask",
        "masking_char": "*"
    }
}
```

3. **Test it:**
```python
from app.presidio_engine import get_engine

engine = get_engine()
text = "Your test text with new entity"
results = engine.analyze(text, entities=["NEW_ENTITY"])
```

4. **Update documentation:**
- README.md - Supported entities
- examples.py - Add example function
- API-REFERENCE.md - Update entity list

## Testing

### Unit Tests

```bash
pip install pytest

# Create test file: tests/test_new_feature.py
# Run tests: pytest tests/
```

### Integration Tests

```bash
# Run entire test suite
python test_api.py

# Run examples
python examples.py
```

### Manual Testing

```bash
# Start API
make run-dev

# In another terminal
python test_api.py
```

## Documentation

### What to Document

- New features
- Configuration options
- API changes
- Breaking changes
- Security considerations

### Files to Update

- `README.md` - User-facing documentation
- `QUICKSTART.md` - Getting started guide
- `API-REFERENCE.md` - API documentation
- `DEPLOYMENT.md` - Deployment instructions
- Code comments - Implementation details

### Documentation Style

- Use clear, concise language
- Include examples
- Use consistent formatting
- Link to related documentation

## Commit Guidelines

### Commit Message Format

```
<type>: <subject>

<body>

<footer>
```

### Types

- **feat:** A new feature
- **fix:** A bug fix
- **docs:** Documentation changes
- **style:** Code style changes (formatting)
- **refactor:** Code refactoring
- **perf:** Performance improvements
- **test:** Adding or updating tests
- **chore:** Build, dependencies, etc.

### Example

```
feat: add support for custom operator configuration

Allow users to configure operator behavior per entity type
through configuration file. Enables more flexible anonymization
strategies for different use cases.

- Add OPERATOR_CONFIG to settings
- Update anonymization logic
- Add configuration examples

Closes #123
```

## Security Considerations

When contributing code:

1. **Never commit secrets** (.env files, API keys, etc.)
2. **Validate user input** before processing
3. **Log securely** - don't log sensitive data
4. **Review dependencies** - ensure security of new packages
5. **Follow OWASP guidelines** - prevent injection attacks

## Performance Considerations

When adding features:

1. **Benchmark** - Test performance impact
2. **Cache** - Consider caching expensive operations
3. **Optimize queries** - Use efficient algorithms
4. **Memory usage** - Check memory footprint
5. **Concurrency** - Consider thread-safety

## Build and Deployment

### Building Docker Image

```bash
docker build -t presidio-vietnamese:latest .
```

### Running Tests in Docker

```bash
docker build -f Dockerfile.test .
```

### Publishing

Maintainers only:
```bash
# Build and push
docker build -t presidio-vietnamese:1.0.0 .
docker tag presidio-vietnamese:1.0.0 ghcr.io/your-org/presidio-vietnamese:1.0.0
docker push ghcr.io/your-org/presidio-vietnamese:1.0.0
```

## Questions or Need Help?

- Open an issue with `[QUESTION]` tag
- Check existing documentation
- Review examples.py for usage patterns
- Look at test cases

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Acknowledgments

Thank you for contributing! Your help makes this project better for everyone.

---

**Happy Contributing!** 🎉
