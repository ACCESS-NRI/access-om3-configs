**1. Summary**:

What has changed?

Why was this done?

**2. Issues Addressed:**
<!-- Add links to github issue(s) this is related to -->
-

**3. AI Tooling**
<!-- Please state how any AI tooling was used to shape this contribution. Of interest to reviewers is both
which tool was used, and for what part of the development process --> 

<!-- ---------------------------------------------------------- -->
<!-- the prompts below are for changes to configuration branches, skip them for main branch changes -->


**4. Dependencies (e.g. on payu, model or om3-scripts)**

This change requires changes to (note required version where true):
- [ ] payu:
- [ ] access-om3:
- [ ] om3-scripts:
<!-- Describe and link to the related changes to dependencies -->

**5. Ad-hoc Testing**

What ad-hoc testing was done? How are you convinced this change is correct (plots are good)?

**6. CI Testing**
<!-- Has the CI-testing been run? -->
- [ ] `!test repro` has been run (or explain why not).
  - Optional: `--commit` to update checksums, `--markers` to select tests,
    and `--walltime` to adjust the PBS job walltime.

**7. Reproducibility**

Is this reproducible with the previous commit? (If not, why not?)
- [ ] Yes
- [ ] No

**8. Documentation**
<!--Does this impact documentation? Has the wiki been updated? Have the `docs/MOM_*` files been updated ?-->

The docs folder has been updated with output from running the model?
- [ ] Yes
- [ ] N/A

A PR has been created for updating the documentation?
<!-- this may be docs.access-hive.org.au and/or access-om3-configs.access-hive.org.au -->
- [ ] Yes: <!--link-->
- [ ] N/A

**9. Formatting**
<!-- Are changes to MOM_input in the same order as docs/MOM_parameter_docs.short? -->

Changes to MOM_input have been copied from model output in docs/MOM_parameter_docs.short?
- [ ] Yes
- [ ] N/A

**10. Merge Strategy**
<!-- What is the planned merge strategy (Merge commit, Rebase and merge, or squash) ?
If not squash, link to the related issue in the commit descriptions -->

- [ ] Merge commit
- [ ] Rebase and merge
- [ ] Squash

