.PHONY: deploy-qa deploy-stage deploy-prod rollback-qa rollback-stage rollback-prod release-check

DEPLOY_WAIT ?= true
DEPLOYMENT_CONFIG_REPOSITORY ?=
CONFIRM ?=

# A DevOps operator starts every hosted-page release through one of these targets,
# each from the clean, up-to-date branch of its environment:
#   deploy-qa     releases the current develop head to QA
#   deploy-stage  releases the current main head to Stage as a release candidate
#   deploy-prod   promotes the exact bundle Stage runs to Prod (asks for confirmation)
# Each target pins the private manifest commit and the source commit in an
# immutable trigger tag; .github/workflows/deploy-hosted-verification.yml repeats
# every check before it obtains AWS credentials. See docs/release-automation.md.
deploy-qa:
	@DEPLOY_ENV=qa DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

deploy-stage:
	@DEPLOY_ENV=stage DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

deploy-prod:
	@DEPLOY_ENV=prod DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

# rollback-<environment> returns an environment to the release it ran before the current one:
# the earlier release's bundle is redeployed unchanged (checked against the checksum in the
# private ledger), nothing is built or deleted, and no release is published. Run it from the
# same clean branch as deploy-<environment>; rollback-prod asks for confirmation.
rollback-qa:
	@ACTION=rollback DEPLOY_ENV=qa DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

rollback-stage:
	@ACTION=rollback DEPLOY_ENV=stage DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

rollback-prod:
	@ACTION=rollback DEPLOY_ENV=prod DEPLOY_WAIT="$(DEPLOY_WAIT)" CONFIRM="$(CONFIRM)" \
		DEPLOYMENT_CONFIG_REPOSITORY="$(DEPLOYMENT_CONFIG_REPOSITORY)" \
		sh .github/scripts/trigger-release.sh

# Validates the release automation; CI runs the same checks.
release-check:
	@sh .github/scripts/test-release-automation.sh
