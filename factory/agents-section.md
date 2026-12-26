<!-- software-factory:start -->
## Software factory

- Larger work goes through the factory. See `factory/README.md`.
- The run folder in `factory/runs/<run-id>/` is the source of truth. Commit it so other agents can see it.
- Record a decision in the run's `decisions.md` when you choose between real options: what, why, what you rejected, who decided.
- Only a person approves gates. Never run `factory.mjs approve` or edit `approvals.json`.
- Never put customer data, patient data or credentials in prompts, tests or run files.
- Check your work with `factory/check.sh quick` before saying it's done.
<!-- software-factory:end -->
