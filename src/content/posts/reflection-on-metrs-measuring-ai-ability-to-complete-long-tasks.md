---
title: "Reflection on METR’s “Measuring AI Ability to Complete Long Tasks”"
date: 2025-12-29
description: ""
status: public-draft
---

This is just a series of notes I’m taking while re-reading METR’s popular paper, which is relevant to my work at MIT. This reflection does not constitute a formal review and really doesn’t constitute my own overall take.

Summary:

- METR put together a few benchmarks, some their own and some public, and timed qualified humans performing them. 170 tasks total.
  - HCAST [8], RE-Bench [2], and Software Atomic Actions (SWAA), a new suite of shorter software tasks
  - that can measure pre-2023 models (Section 3.1.3)
- They then compared the success rate of various LLMs on these tasks of varying “human-completion” length

My main gripes:

- The kinds of skills a human employs over software engineering tasks of varying length (1 min, 1 hour, 1 day, 1 month) are quite heterogenous. I don’t at all think we can think of this as one coherent scale. the nature of cognition a human must employ over these regions of taskspace are quite varied, such that we aren’t comparing apples to apples, and putting them all on a human-completion-time scale creates an artificial comparison
- unclear robustness: SWAA are most of the short-horizon tasks and AI performs very well on them. if we exclude them, or find other short-term tasks that ai does poorly, the observed trend seems like it would not hold!
- 50% completion rate is an exceptionally poor target. in reality, a **90**% success rate may or may **not** be economically siignificant
  - they also compare to 80%, with no justification?
  - “However, there is a large gap between models’ 50% time horizon and 80% time horizon” meaning they prob tried 90% and found the gap too threatening to their results to reportt
- time between release date is clearly not the casual factor here. we’re going through a unique investment in compute and early wins in algorithmic progress. i’m almost certain this team looked at these factors as well, and the fact that they report no results on them tells me the results were negative or otherwise uncompelling

my other thoughts

- limited information intake – X bytes per second
- but far improved context management. can compress huge amount of data into a world model
- Also, planning. humans can make detailed plans and iterate upon them as new information comes in, seamlessly (?)
- also, understanding implicit requirements and preferences from other humans (mangers, stakeholders, …) and pieces of culture (organizaitonal norms, modern software preferences, company values)
- when it comes to month-long software tasks, i can think of an important distinction
  - working on a project for a month by yourself -> creating an entire platform or application
    - design phase/decision making phase, building phase, testing phase, user feedback phase
      - takes a lot of planning and taste as well as execution
      - it is not just chaining 30-minute software tasks together
  - working on aproject with others
    - requires ability to model someone’s preferencs based on relatively small amount of information. meetings, emails, supported by person-model basde on shared work history, reputation, and shared cultural upbringing
- as metr is a non-academic research group with a clear angle, i find this to be a good practice in smelling bs. i have an inclination to be skeptical and am looking closely at every decision where deception could be hidden
- can we scale this up? i don’t really trust this limited set of benchmarks. what would it look like to make a large-scale version which can generalize across arbitrarily large numbers of benchmarks?

Things I didn’t notice before

- messiness index
  - notably, no plateau in performance trend for higher messiness subsets

important quotes (to me)

- Our supplementary experiments find little evidence of performance trends being slower on the somewhat more realistic tasks we tested, but do not rule out the possibility that trends are meaningfully slower on the distribution of tasks required to automate software engineer jobs.
  - my key question. I’m not very satisfied with the supplementary experiements
- Recent work has developed more complex agent benchmarks. AgentBench [12] evaluates agents across diverse environments including web browsing, coding, and game playing. MLAgentBench [13] focuses specifically on machine learning research tasks, while ToolBench [14] assesses tool use capabilities. The recent ZeroBench [15] involve difficult reasoning, but in the context of visual puzzles rather than economically valuable tasks. Other noteworthy benchmarks include GAIA [16], which evaluates reasoning across multiple modalities, and BIG-bench [17], which contains hundreds of diverse tasks including many requiring multi-step reasoning.
- Software engineering has emerged as a particularly informative domain for evaluating AI capabilities. HumanEval [18] and MBPP [19] provide programming challenges of varying complexity, while more complex benchmarks like SWE-bench [20] and APPS [21] test more sophisticated programming abilities. We use SWE-bench Verified [7]’s human time estimates for task completion in our work. RE-Bench [2], which we incorporate in our dataset, evaluates models on complex research engineering tasks that may require hours of human effort and compares AI performance to human machine learning engineers. While these benchmarks provide valuable insights into specific capabilities, they often lack a unified metric that allows for tracking progress over time and comparing models of vastly different capabilities. Our time horizon approach aims to address this gap by providing a continuous metric that can be used to measure progress across different capability levels.
  - need to read up on these

review spots

- section 4

questions:

- why did humans fail? how long did it take them vs the sucessful folks?
  - did they give up? did they have small errors?
- can you control for tool use somehow?
  - this seems like a key advantage for newer models
  - this could be a one-time catchup as we entered a new phase of development
- can you control for reasoning/context length?
- selection of benchmarks is under-explained imo.
  - why are we not trying to cover all software engineering tasks, or explaining why this set is representative?
  - I fear that intentional inclusin of fast-easy and cosntruction of long-hard artificially exagerates the logistic curve
- what happens if we restrict the set of benchmarks?
  - the vast majority of short-range tasks are in SWAA. if these are things AI are just known to be good at,
- what are all the task families?
  - down-weighting some families is quite important because some rare tasks may have lots of sway
- how do you handle the scoring of non-binary tasks?
  - ex cherry picking here
  - “Note that binarization particularly affects more challenging tasks such
  - as RE-Bench, since current frontier models’ partial progress is usually binarized to 0″
    - soo sketchy!
- what baselines did you keep/dump?
- why did only swaa get a prompting scaffold? isn’t this an advantage?
