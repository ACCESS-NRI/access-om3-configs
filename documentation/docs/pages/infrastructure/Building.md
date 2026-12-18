
If you don't want to use a precompiled executable from an [ACCESS-OM3 release](https://github.com/ACCESS-NRI/ACCESS-OM3/releases), you can build it yourself.

Most users won't need to do this, it is only if you want to change the source code of ACCESS-OM3.

For users of ACCESS-OM3 model configurations released by ACCESS-NRI, knowledge of the exact location of the model executables is not required. Model configurations will be updated with new model components when necessary.

### Executable Deployments

By default, users will run exectuables stored in the `vk83` project. These are deployed automatically on completion of a Pull Request into the [ACCESS-OM3 Deployment Repository](https://github.com/accESS-NRI/access-om3).
Some details on that process are in the [ACCESS-OM3 Deployment README](https://github.com/accESS-NRI/access-om3) and some high level details on these builds are in the [deployment release notes](https://github.com/ACCESS-NRI/ACCESS-OM3/releases)

Three default ACCESS-OM3 builds are provided:

    access-om3-MOM6
    access-om3-MOM6-CICE6
    access-om3-MOM6-CICE6-WW3

These executables are optimised for the Sapphire-Rapid hardware from Intel (e.g. the _normalsr_ queue), and may not run on Cascade-Lake (e.g. the _normal_ queue) or older hardware. The same executable is used for released non-BGC and BGC (WOMBATlite) configurations, and for global and regional configurations. Different executables exist only where different combinations of active model components (e.g. MOM6, CICE6, WW3) are used.

In addition to the ACCESS-OM3 executables, a `mom6-solo` executable is also built. This uses the same MOM6 source code, but is built with the MOM6 [solo_driver](https://github.com/ACCESS-NRI/MOM6/tree/2026.05/config_src/drivers/solo_driver) instead of the NUOPC cap, so it has no NUOPC coupling infrastructure and runs MOM6 stand-alone. This is useful for testing, or for running MOM6 solo configurations, such as [ANU-tub](https://github.com/ACCESS-Community-Hub/anu-tub).

### Software Structure

ACCESS-OM3 is run as a single executable, which links to libraries for all model components, and couples (connects) them using the NUOPC framework. This is different to previous ACCESS models which used OASIS3-MCT for coupling and have one executable for each model component (e.g. ACCESS-OM2).

The definition of the final exectuable is in the [access3-share repository](https://github.com/accESS-NRI/access3-share), whilst model-components all have their own `ACCESS-NRI` repositories:

- [https://github.com/ACCESS-NRI/MOM6](https://github.com/ACCESS-NRI/MOM6)
- [https://github.com/ACCESS-NRI/CICE](https://github.com/ACCESS-NRI/CICE)
- [https://github.com/ACCESS-NRI/WW3](https://github.com/ACCESS-NRI/WW3)

The repositories for each model-component are forked from the canonical or upstream codebases for each model component and only contain minor changes for consistency with access-om3 components and to support a CMake build system.

The [access3-share repository](https://github.com/accESS-NRI/access3-share) also contains code for some shared libraries used for data-forcing and common infrastructure. As such, the access3-share contains both dependencies for model components (access3-share libraries) and the final exectuable, which dependends on model components.

### Ad-hoc builds

For testing and feature development, a typical approach can be:

- Clone the relevant repository for the model-component or access3-share
- Make the changes
- Open an issue in that repository and push the changes back to a branch on that repository. The branch should be named with the issue number.

This can then be built using the pre-release build infrastructure described in this [Hive Docs article](https://docs.access-hive.org.au/models/build_a_model/create_a_prerelease/). A pre-release build uses a GitHub action to automatically build on NCI's Gadi. Please contact the ACCESS-NRI ocean team for access to the relevant github repositories and support.

For more complex changes and to assist in faster iterations of code changes, it may make more sense to setup a personal spack instance, as described in [Modify and build an ACCESS model source code](https://docs.access-hive.org.au/models/build_a_model/build_source_code/). A personal spack instance allows builds from a local copy of source code on NCI's Gadi, however should not be used for experiments as provenance of the build is not stored.

Changes to only compile time options (e.g. debug/optimisation flags, compiler choice), can normally be achieved through a pre-release build without changes to the source code of each model component. The spack documentation has some information on how to set these options. Changes to spack variants can also be achieved through a pre-release build. 
The variants for spack-packages are in the [recipes for each spack-package](https://github.com/ACCESS-NRI/access-spack-packages/tree/api-v2/spack_repo/access/nri/packages). For example, to build a MOM6 only executable, without interactive sea ice or waves, `configurations=MOM6` can be specified as the [_configurations_ variant](https://github.com/ACCESS-NRI/access-spack-packages/blob/b73ecc20a21859006a6e58c2c6de8c2e32eabae4/packages/access3/package.py#L37) for _access3_. 

There are two sorts of debug builds also possible

- building with `build_type=Debug` can be useful for getting more information on model crashes as it adds extra runtime checks, for example to find uninitialized variables. These should not be used for general model runs as they are much slower. These debug builds are largely untested, but will probably get fixed up over time.
- building for an interactive debugger. We suggest Linaro DDT and the Linaro Forge remote client. [Instructions](https://docs.access-hive.org.au/models/build_a_model/build_source_code/#debugging-a-model) are available on the ACCESS-Hive docs.

### New Software Deployments

When it is needed to update the model components to incorporate upstream updates to code, this triggers a new major release of the access-om3 executable. Incorporating upstream updates means that bug fixes and new features developed by the development communities are included. This is a release of the executable only and generally is not publicly announced. The new exectuables are then used in configurations. Note this is a distinct activity from configuration releases, which will use a specific ACCESS-OM3 executable version and are publicly announced. The assumption is that most users will run or start from a release configuration, and often will not change the executable directly.

Definitions are as follows, see also under commented headings in [spack.yaml](https://github.com/ACCESS-NRI/ACCESS-OM3/blob/main/spack.yaml). `Main Components` consist of: `access3`, `access-cice`, `access-mom6`, `access-ww3`, `access3-share`, `access-generic-tracers`, `access-mocsy`. `Other Dependencies` are: `esmf`, `parallelio`, `netcdf-c`, `netcdf-fortran`, `fms`, `openmpi`, `fortranxml`. The `Compiler` is listed under `all`, e.g. `'%oneapi@2025.2.0'`. To locate relevant forks and available versions, one should look at the customised [access-nri spack packages](https://github.com/ACCESS-NRI/access-spack-packages/tree/main/packages) (e.g. `packages/access-mom6/package.py` has ` git = "https://github.com/ACCESS-NRI/MOM6.git"`) and [the Spack upstream fork](https://github.com/ACCESS-NRI/spack) (e.g. `var/spack/repos/builtin/packages/esmf/package.py` has `git = "https://github.com/esmf-org/esmf.git"
` with ` version("8.7.0", sha256="d7ab266e2af8c8b230721d4df59e61aa03c612a95cc39c07a2d5695746f21f56")`.

These are the high-level steps to update the model component versions:

1. **Choose new component versions**: These need to be chosen based on currently known issues/bugs and desired features in the new release. The versions in [ESCOMP/CESM/ submodules file](https://github.com/ESCOMP/CESM/blob/cesm3.0-alphabranch/.gitmodules) are a good starting point, as we know NCAR have already checked for compatibility between these versions. Make a [new issue using the template](https://github.com/ACCESS-NRI/access-om3-configs/issues/new?template=upstream-model-component-update-.md) to discuss the new versions.
1. **Choose new dependency versions**: Similarly, choose new versions for external dependencies and compilers. The current versions are listed in [spack.yaml](https://github.com/ACCESS-NRI/ACCESS-OM3/blob/main/spack.yaml). The available versions are limited to those available in the current install of spack packages.
1. **Setup a pre-release** with the changes only to dependencies and compilers in [ACCESS-OM3 MDR](https://github.com/ACCESS-NRI/ACCESS-OM3/pulls).
1. **Setup a draft-PR** on a configuration. This allows for testing that the new build runs and has reproducability with previous builds. A draft-PR to [dev-MC_100km_jra_ryf](https://github.com/ACCESS-NRI/access-om3-configs/blob/e836a710b4324a6f942c8bd9855afb627c16e685/config/ci.json#L28-L29) can be a good choice as it runs [all](https://github.com/ACCESS-NRI/model-config-tests/?tab=readme-ov-file#selecting-tests-using-markers) (historical, determinism and determinism over restart) reproducability tests. If changing compilers, it may make sense to run these tests without compiler optisations on (e.g. -O0).
The versions can be changed in the access-om3 deployment repository by changing the [spack.yaml](https://github.com/ACCESS-NRI/ACCESS-OM3/blob/main/spack.yaml). Unless there is an interface change between depedencies, the old access-om3 model components should still build with the new dependencies. The following commands will create the needed pull request:

        cd path/to/clone/of/access-om3-configs
        gh issue create --title "Testing model upstream component and dependencies update: 2026.01.000" --body "Issue to discuss the testing of new model build 2026.01.000." --assignee "@me" --label "all-configurations"
        git checkout dev-MC_100km_jra_ryf
        git checkout -b 1032-model-buid-update-test
        #edit `spack.yaml`
        git push origin 1032-model-buid-update-test
        gh pr create --title "Testing model build 2026.01.000 on " -B dev-MC_100km_jra_ryf --body "Closes #1032. PR to test new om3 build 2026.01.000." -d

1. **Update component repositories**

    For [access3-share](https://github.com/accESS-NRI/access3-share)

    1. checkout the current default branch
    2. update the three submodules with the chosen upstream commit from step 1
    3. test the build (e.g. [using spack develop](https://docs.access-hive.org.au/models/build_a_model/) and [build-CI](https://docs.access-hive.org.au/models/build_a_model/create_a_prerelease/)) and fix/update patches as required
    4. make a pull request into main with the new versions

    For each model-component ([MOM6](https://github.com/accESS-NRI/mom6), [CICE](https://github.com/accESS-NRI/CICE), [WW3](https://github.com/ACCESS-NRI/WW3/))

    1. checkout the current default branch
    2. rebase with the chosen upstream commit
    3. create a new branch with a temporary name (e.g. _rc-dev/2025.08_ or _rc-CICE6.6.1-x_)
    4. test the build (e.g. using spack develop and build-CI) and fix issues. 
    5. If there are bugs found, raise in the appropriate upstream repository.
    5. push the new branch and make this the default branch for that repository (in the repository settings)

    The strategy for branch names should be in the wiki of each access-nri fork of these repostiories.
    Typically CICE branches follow the upstream version (e.g. _CICE6.6.1-x_ is the ACCESS branch based on the upstream _CICE6.6.1_ release).
    MOM6 and WW3 branch names follow the major part of CalVer (e.g. a branch based on upstream commits in August 2025 is _2025.08_)


    In the build CD PR, incrementally add each component (using a git.ref) and run repro-CI in the configuration PR for each change

    e.g. 

    - first: change the compiler, then run repro-CI and see the if the answers change;
    - second: update external depencies;
    - third: update access3-share and access3;
    - fourth: update remaining model components one by one.

    You may find components have interrelated changes and cannot be built seperately. Seperately, the config will often need the field dictionary updated from [upstream](https://github.com/ESCOMP/CMEPS/blob/main/mediator/fd_cesm.yaml). Each model component and cap may have other changes as described in the release note / git history for that component. Work through any issues and updates until the model runs. 

    Take note of conflicts found (e.g. some new model components might need changes to depencies to build)

    Once every component is updated in the PR, and you are generally happy the changes are correct, move to the next step. Hopefully you can iterate and modify such that only the model components which were expected to change answers (based on information from MOM/CICE consortia and release notes) have changed answers.


1. **Tag the build components**: Once you are happy with the build, tag each model component fork with the new release number. Typically the first release from a _2025.08_ branch would be _2025.08.000_, or from the _CICE6.6.1-x_ branch would be _CICE6.6.1-0_

    Add the tags to spack-packages ([see example PR](https://github.com/ACCESS-NRI/access-spack-packages/pull/297)) and update the spack packages with any version dependencies found.

1. **Deploy**: Deploy the new version, using the new release versions using the CD process in [https://github.com/ACCESS-NRI/ACCESS-OM3](https://github.com/ACCESS-NRI/ACCESS-OM3).

1. **Update the configurations**: Update all [https://github.com/ACCESS-NRI/access-om3-configs](https://github.com/ACCESS-NRI/access-om3-configs) dev-branches with the build from the new access-om3 deployment & related changes (e.g. `fd.yaml` and other config changes needed for it to run, including minimum payu version)

**For new minor releases**, these steps can be simplified. Instead of making new branches for model components and updating from upstream, instead make PRs to the existing branches and tag with an incremented minor version number (e.g. following from the examples above, the minor update would be 2025.08.001 or CICE6.6.1-1). Unless necessary, typically minor releases would not change compilers or external depedencies.
