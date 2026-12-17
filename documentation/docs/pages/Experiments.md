# ACCESS-OM3 Experiments

The below lists key experiments that are being used to improve, evaluate and drive development for OM3. We welcome scientific and technical feedback on these runs. If you would like to get involved in evaluation of these runs, see instructions [here](https://github.com/acCESS-Community-Hub/access-om3-paper-1/) and an overview [here](/contributing/Overview/#help-us-evaluate-and-improve-applications-of-om3). 

There are three types of experiment:

- **Release**: control experiments for released (beta) configurations.
- **Dev**: experiments using development versions of the configurations (e.g. feature branches, pre-release builds).
- **Sensitivity**: experiments that explore specific parameter choices rather than serving as control experiments. Because they serve specific interests, we don't necessarily track them in the same level of detail.

Output is not kept long-term and may be deleted once newer control experiments are available. Tick "Show deleted" to include experiments whose output has been deleted. Their run logs and evaluations are still available.

This data, and the configurations they are based on, are licensed by 
[CC-by-4.0](https://creativecommons.org/licenses/by/4.0/) and therefore can be freely shared, 
distributed and modified. Users of ACCESS-NRI models, data, tools or expert support are required
 to clearly include an [acknowledgement](https://www.access-nri.org.au/resources/acknowledging-us/)
  in all publications/reports/public releases.


{#- The table is constructed from experiments.yaml (next to this file). Edit that file to add or change an experiment. -#}
{%- set CONFIG = "https://github.com/ACCESS-NRI/access-om3-configs/tree/" -%}
{%- set BUILD = "https://github.com/ACCESS-NRI/ACCESS-OM3/releases/tag/" -%}

{#- First, define two macros for re-usable functionality for each table row. -#}
{%- macro store(e) -%}
{#- Buttons that copy the datastore path and the experiment's output folder (blank if not given, "Deleted" if the output is gone) -#}
{%- if e.get('deleted') -%}
Deleted
{%- elif e.get('datastore') -%}
{%- set folder = e.datastore.rsplit('/', 1)[0] ~ '/' -%}
<button type="button" class="exp-copy" data-copy="{{ e.datastore }}" title="{{ e.datastore }}">Copy datastore path</button> <button type="button" class="exp-copy" data-copy="{{ folder }}" title="{{ folder }}">Copy output path</button>
{%- endif -%}
{%- endmacro -%}

{%- macro hidden(e) -%}
{#- These properties are available to be filtered by, but not shown in the table -#}
{{ e.nominal_resolution }} | {{ e.forcing }} | {{ e.components | join(' + ') }} | {{ e.type }} | {% if e.get('deleted') %}Deleted{% endif %}
{%- endmacro %}

{#- Second, figure out which of the resolutions and components to allow filtering by. -#}
{#- Component combinations that exist in the YAML, e.g. "MOM6 + CICE + WOMBATLite" -#}
{%- set combos = experiments | map(attribute='components') | map('join', ' + ') | unique | sort -%}
{#- Resolutions that exist in the YAML, smallest first (values are "<number> km", see experiments.schema.json) -#}
{%- set resolutions = experiments | map(attribute='nominal_resolution') | map('replace', ' km', '') | map('int') | unique | sort -%}
{#- Types that exist in the YAML -#}
{%- set types = ['Release', 'Dev', 'Sensitivity'] | select('in', experiments | map(attribute='type') | list) | list -%}

{#- Show the filters #}

<div class="exp-filter">
<label>Search <input type="search" autocomplete="off" data-filter="search" placeholder="name, build, description..."></label>
<label>Components <select autocomplete="off" data-filter="Components"><option value="">Any</option>{% for c in combos %}<option>{{ c }}</option>{% endfor %}</select></label>
<label>Resolution <select autocomplete="off" data-filter="Resolution"><option value="">Any</option>{% for r in resolutions %}<option>{{ r }} km</option>{% endfor %}</select></label>
<label>Forcing <select autocomplete="off" data-filter="Forcing"><option value="">Any</option><option>JRA-IAF</option><option>JRA-RYF</option><option>ERA-IAF</option></select></label>
<span class="exp-ticks" role="group" aria-label="Type">Type {% for s in types %}<label><input type="checkbox" autocomplete="off" data-filter="Type" value="{{ s }}" checked> {{ s }}</label>{% endfor %}</span>
<label><input type="checkbox" autocomplete="off" data-show="Deleted"> Show deleted</label>
</div>

{#- Show the table; rows are built from experiments.yaml #}

<div class="exp-table" markdown>

| Experiment | Evaluation | Base Configuration | Date | Description | Model build | Length (years) | ESM Datastore | Resolution | Forcing | Components | Type | Deleted |
|----|----|----|----|----|----|----|----|----|----|----|----|----|
{% for e in experiments -%}
| [{{ e.experiment }}]({{ e.runlog }}) | {% if e.get('evaluation') %}[Evaluation]({{ e.evaluation }}){% endif %} | [{{ e.config.get('branch') or e.config.commit[:7] }}]({{ CONFIG ~ e.config.commit }}) | {{ e.date }} | {{ e.get('description', '') }} | [{{ e.build.name }}]({{ e.build.get('url') or (BUILD ~ e.build.name) }}) | {{ e.years }} | {{ store(e) }} | {{ hidden(e) }} |
{% endfor %}

</div>
