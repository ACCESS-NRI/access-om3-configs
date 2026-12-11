# AGENTS.md

Guidance for AI coding agents working in ACCESS-NRI/access-om3-configs.

The human docs are the reference for how this repo works: [`CONTRIBUTING.md`](CONTRIBUTING.md) and `documentation/docs/` on `main` (published at https://access-om3-configs.access-hive.org.au), especially `pages/infrastructure/Git-practices.md`, `pages/infrastructure/Building.md` and `pages/Tips-and-tricks.md`. Read them before making changes. This file only lists rules and pitfalls an agent is likely to miss.

## Working here

- **Ask rather than guess**, e.g. which configurations a change should go to, or whether it is meant to change answers.
- **Parameter values are a science decision.** Don't choose or "improve" a value yourself. If you suggest one, say where it comes from (an issue, a paper, GFDL's OM4/OM5, another ACCESS-OM3 configuration) and leave the decision to the user.
- **Keep changes small.** Every changed line should come from the request. If you notice something unrelated that looks wrong, mention it rather than fixing it in the same PR.
- **Say what you ran and what it showed.** Don't call a change answer-neutral or tested unless a run shows it (e.g. `!test repro` passing without `--commit`). Never use `--commit` just to make a failing test pass; find out why the answers changed first.

## Terminology

- **Config files:** the hand-edited text files on each configuration branch that set up the run (`config.yaml`, `MOM_input`, `ice_in`, `nuopc.runconfig`, `diag_table`, ...).
- **Manifests and docs:** files payu also stores on the branch but writes itself. `manifests/` records the path and hash of each executable, input and restart (see "Changing an input" for the one case where you edit it). `docs/` holds the model's own record of the parameters it used (e.g. `MOM_parameter_doc.*`). Neither is read as configuration.
- **Inputs:** the binary files (grids, meshes, initial conditions, forcing, remap weights, ...) listed in `config.yaml` under `input:`. They are not stored in git; they live under `/g/data/vk83/` and are tracked by path and hash in `manifests/input.yaml`.

## Branches

- `main` holds CI and documentation only. Each configuration is a separate `dev-<config>` / `release-<config>` branch with no shared history with `main`.
- Never commit to, or create, branches starting with `dev-` or `release-`. Make a feature branch named `{issue_number}-{config_branch}` and open a PR to the `dev-` branch.
- A `dev-` branch must keep meeting the guidelines for a `dev-*` branch (`pages/contributing/Add-Supported-Config.md`) after every PR. If a PR would break one, say so in the PR.
- To apply the same change to other configs, comment on the merged PR with `!cherry-pick <hash...> into <branch...>` (the commits must already be merged into that PR's base branch). See [Commits](#commits) for which commits to include.
- If it conflicts on several branches, make one PR by hand per group of similar branches, then `!cherry-pick` from that PR once merged.
- `M_regional_template` is also a configuration branch (MOM6-only regional template): include it when applying a change to all configs.

## Changing a configuration

- **Changing an input:** every path in `config.yaml` `input:` has an entry in `manifests/input.yaml` (`fullpath`, `binhash`, `md5`). If you change the path, update the entry too. Compute hashes with payu's own library (`yamanifest.hashing.hash(path, "binhash")` and `"md5"`, run from payu's Python environment), or by running `payu setup`.
- Inputs must be in a new date-versioned directory (`YYYY.MM.DD`) under `/g/data/vk83/prerelease/configurations/inputs/` (enough for `dev-` branches) or `/g/data/vk83/configurations/inputs/` (needed by the CI workflow that updates `release-` branches). They get there through ACCESS-NRI/model-config-inputs, never by copying them yourself.
- **`MOM_input`:** everything from the "This file was written by the model..." header onwards must be an exact copy of `docs/MOM_parameter_doc.short`. Replace that section whole; don't edit individual lines.
- **`docs/` on a config branch** is updated automatically by payu when the configuration is run (payu copies the model's parameter output into it). Run the model to refresh it rather than editing it by hand. The `doc/` folder on `main` is updated by the `update-doc-folder` workflow; don't edit it directly either.
- **`fd.yaml`** (the NUOPC field dictionary) should be an exact copy of `mediator/fd_cesm.yaml` from the ACCESS-NRI/CMEPS branch used by the configuration's `access-om3` release (e.g. `cmeps1.1.35-x`). When a new build adds or renames coupled fields, copy the whole file from there; don't hand-add entries. If the configs need a change to it, make the change in ACCESS-NRI/CMEPS first.
- **Default values:** config files generally only list settings that differ from the default. Don't add a setting at its default value.
- **Clean diffs:** change only the lines you need to, and put a new setting in its namelist group or section, not at the end of the file.
- **Configuration docs:** the pages in `documentation/docs/pages/configurations/` on `main` explain and quote parameter values. When a PR changes a parameter, search those pages for it; if they quote the old value or the reasoning no longer holds, suggest the docs change to the user (it would go in a separate PR to `main`, linked to this one). Link a setting with a GitHub code search, either of the `doc/` folder on `main` (e.g. `repo:ACCESS-NRI/access-om3-configs path:doc/MOM_input content:DIABATIC_FIRST`) or of the default branch of the component's ACCESS-NRI fork (e.g. `repo:ACCESS-NRI/WW3 path:model/src/w3wavemd.F90 DTMAX`).
- **payu features:** when adding a new option to `config.yaml`, check which payu version introduced it (payu changelog and docs). If it's newer than `payu_minimum_version` in `config.yaml`, raise `payu_minimum_version` in the same commit.
- **Executable:** `dev-` and `release-` branches must load a released `access-om3` module from `/g/data/vk83/modules`. Prerelease modules (`access-om3/prNNN-M`) are for testing in a draft PR or a local copy only.
- **PIO settings** (`MED_modelio` and `ICE_modelio` in `nuopc.runconfig`). Recommended (#1901; the exact counts may still be tuned):
  - `pio_rearranger = 1` (box). The subset rearranger (`2`) makes mediator restart writes very slow (e.g. 583 s vs 33 s on the 8km).
  - `pio_typename = netcdf4p`. With the box rearranger it is as fast as `pnetcdf`.
  - About one IO task per node for the mediator and CICE: `pio_stride` = cores per node (104 on `normalsr`), `pio_root = 1`. Large configs can use more for CICE (the 8km uses two per node, `pio_stride = 52`).
  - If the mediator and CICE fit on one node (e.g. 100km), leave the IO task counts as they are.
  - The mediator and CICE share the same PEs in these configs, so base the counts on `cpl_ntasks`/`ice_ntasks` in `PELAYOUT_attributes`, and recompute them when the PE layout changes.
  - PIO rejects `pio_numiotasks * pio_stride > <comp>_ntasks` with `PIO_EINVAL`, even when the IO ranks `pio_root + i * pio_stride` would all exist (NCAR/ParallelIO#1986). The model then aborts in `PIOc_Init_Intracomm` with no error message. So use `floor(ntasks / pio_stride)` IO tasks; a partly used last node gets none. Check and update this note when https://github.com/NCAR/ParallelIO/issues/1986 is resolved.

## Building the model

The executable is not built in this repo. See `pages/infrastructure/Building.md` for the full process. In short:

- **Source:** code changes go to the ACCESS-NRI fork of the component (MOM6, CICE, WW3) or to access3-share (CMEPS/CDEPS, shared code and the final executable). Each change needs an issue in that component's repository (linking any related access-om3-configs issue); name the branch after it. If there isn't one, ask the user whether to open it.
- **Prerelease build:** in a clone of ACCESS-NRI/ACCESS-OM3 (the deployment repo; its `spack.yaml` pins the version of every component), point `spack.yaml` at the commit (`'@git.<full-sha>=<version>'`, e.g. `'@git.<sha>=CICE6.6.3-2'`). Spack variants such as `build_type=Debug` go in `spack.yaml` too. Also cut `access3`'s `configurations=` down to the one being tested (usually `configurations=MOM6-CICE6`), so the build doesn't make executables nobody uses. Open a draft PR to `main` titled `[Do not merge] Prerelease: ...`; the bot builds on Gadi and comments the module name (`access-om3/prNNN-M`). If the deploy fails in an unrelated dependency, rerun the failed job or comment `!redeploy`.
- **Using a prerelease in a config:** add `/g/data/vk83/prerelease/modules` to `modules: use:` and load `access-om3/prNNN-M` in `config.yaml`. Only do this in a draft PR or a local copy (see [Changing a configuration](#changing-a-configuration)). Prerelease modules are deleted eventually, so don't rely on them for long-running experiments.
- **Faster iteration:** a personal spack instance (`spack develop`) can build from a local source tree, but the build has no provenance, so don't use it for experiments.
- **Hardware:** the executables are optimised for Sapphire Rapids (`normalsr`) and may not run on `normal` (Cascade Lake).

## Commits

Structure commits so they can be cherry-picked cleanly into other configs:
- **One change per commit.** If a PR makes several unrelated changes, put each in its own commit and reference its issue in the commit message (e.g. `Raise MAXTRUNC (#1595)`). Merge the PR with a **merge commit**, not squash, so each change keeps its own commit. A PR that makes one change (e.g. a docs fix on `main`) can be squashed.
- **Checksums in a separate commit.** Keep the config change and the updated checksums (from `!test repro --commit`) in separate commits. Cherry-pick only the config change, then run `!test repro --commit` on each bot-opened PR so each target branch gets its own checksums.
- **Signed commits.** All ACCESS-NRI repositories require signed commits.

## Pull requests

- Fill in [`.github/pull_request_template.md`](.github/pull_request_template.md) for every PR except bot-created cherry-picks or documentation only changes.
- Say in section 3 "AI Tooling" how AI tools were used (see `pages/contributing/Overview.md`).
- If there's no issue for the change, ask the user which issue to link to.

## CI commands (PR comments)

- `!test repro`: short run on Gadi comparing checksums. Options are defined in ACCESS-NRI/model-config-tests `.github/actions/parse-test-comment-command/parse_test_comment_command.py`, and valid `-m` markers in `src/model_config_tests/config_tests/conftest.py` (`pytest_configure`).
  - For the expensive configs (8km and panan), run only `-m repro_historical` unless the change could affect restart reproducibility or determinism.
  - A change that shouldn't alter answers (e.g. IO settings) should pass without `--commit`. If it doesn't, investigate before committing new checksums.
  - Don't post `!test repro` on a PR while another `!test` is still running on it. Runs for the same commit share one experiment directory and break each other.
  - When the bot reports ":fire:" (an error, not a checksum mismatch), the model run failed. The experiment is on Gadi under `/scratch/tm70/repro-ci/experiments/access-om3-configs/pr<N>/<branch>/<commit>/control/<exp>/`; start with `access-om3.err` and the PBS `.e`/`.o` files there.
- `!cherry-pick <hash...> into <branch...>`: on a merged PR; a bot then opens a PR on each target branch. Each new PR's workflows need approving by a maintainer before CI runs; remind the user to approve them. `!test repro` can be posted before they're approved, and the bot still runs it.
- `!bump major|minor`: on `dev-` to `release-` PRs.

## QA checks

QA tests from model-config-tests run on every PR to `dev-`/`release-`. Before fixing a failure, check whether it also fails on the base branch. If it does, it isn't caused by the PR, so leave it for a separate PR. For example:
- `test_access_om3_manifest_exe_in_release_spack_location`: a prerelease module is loaded.

## Reviewing

- Check that the grid size (nx, ny) is the same in every place it is set, especially when the grid or land mask changes:
  - `datm_in` and `drof_in`: `nx_global`, `ny_global`
  - `ice_in`: `nx_global`, `ny_global`
  - `nuopc.runconfig`: `atm_nx`/`atm_ny`, `ice_nx`/`ice_ny`, `ocn_nx`/`ocn_ny`, `rof_nx`/`rof_ny` (and `wav_nx`/`wav_ny` for WW3 configs)
  - `MOM_input`: `NIGLOBAL`, `NJGLOBAL`
- When a PR adds or changes inputs, check each new file's metadata (`ncdump -h`: the `history` and `inputFile`/`input_file` attributes, plus the `.README.md` next to it in the inputs directory):
  - The script commit it records (om3-scripts, make_om3_topo) is the one the PR says was used, and is on the source repo's `main` and up to date with it (e.g. `gh api repos/ACCESS-NRI/om3-scripts/compare/<commit>...main`). If `main` has moved on, check whether the newer commits change the scripts used.
  - The md5 it records for each upstream input matches the md5 of that input in `manifests/input.yaml` (e.g. `topog.nc` for the meshes, `kmt.nc`, tideamp and bottom roughness; the masked mesh for the runoff weights). A mismatch means the file was made from a different version of that input.
  - If the script commit changed since the previous inputs, look at what changed in the scripts. Inputs can change well beyond the PR's stated edit, and the PR description should say so.
- A change to `NIPROC`/`NJPROC`/`LAYOUT` in `docs/MOM_parameter_doc.layout` is expected when the land mask or `ncpus` changes (`AUTO_MASKTABLE` drops land-only blocks). Check the arithmetic against `ocn_ntasks` in `nuopc.runconfig` before raising it.
- Because payu updates `docs/` when it runs, a local run directory can contain `docs/` changes that aren't on the remote branch. Compare against the remote branch tip, not a run clone.
- If the PR changes a parameter, check there is a linked docs PR to `main`, or a reason why the configuration pages don't need one.

## Gadi

These configurations are only developed and tested on Gadi at NCI. Paths, modules, PBS settings and CI all assume Gadi and access to the NCI projects they use (e.g. `vk83`).

- `gh`: `module use /g/data/vk83/modules && module load gh`. `gh pr edit` and `gh issue view` can fail with a "Projects (classic) is being deprecated" GraphQL error; use the REST API instead (e.g. `gh api -X PATCH repos/ACCESS-NRI/access-om3-configs/pulls/<N> -F body=@body.md`).
- payu: `module use /g/data/vk83/modules && module load payu` (in the same shell as `payu`)
- Python with xarray/netCDF4: `module use /g/data/xp65/public/modules && module load conda/analysis3`
