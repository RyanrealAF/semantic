
import { IngestedDocument } from "./types";

export const initialDocs: IngestedDocument[] = [
  {
    id: 'doc-001',
    title: 'RyanrealAF Master Doctrine (Tier 1)',
    content: `RYANREALAF MASTER DOCTRINE ARCHIVE. TIER 1: CORE DOCTRINE - FOUNDATIONAL THEORY, TACTICS, AND DEFENSE PROTOCOLS. 
    Authenticity Ain’t Optional (AAO): Unfiltered truth used as a cognitive firewall. 
    Build While Bleeding (BWB): Transformation of suffering into immediate defense and art. 
    The Soul's Veto: Somatic trauma response as a final protective measure against manipulation. 
    Anvil Protocol (AP): Master blueprint for multi-agent truth synthesis.
    Dead Man’s Switch (DMS): Legal deterrent ensuring automatic evidence release upon silence thresholds.
    Breadcrumb Web (BCW): Engineered evidence network documented as Nodes and Branches.`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    tags: ['doctrine', 'strategy', 'defense']
  },
  {
    id: 'doc-002',
    title: 'A Multi-Trail Forensic Approach',
    content: `Methodology for detecting covert orchestration by analyzing converging streams of evidence ("trails"). 
    A trail represents any documentable sequence of related actions. 
    Coordination reveals itself through the synchronization of independent processes (nodes of convergence).
    Categories include: Internal Communications, Witness Management, Document Flow, Media/PR, and Digital Footprints. 
    The approach shifts from "who ordered what" to "who knew what and when".`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    tags: ['forensics', 'coordination', 'analysis']
  },
  {
    id: 'doc-003',
    title: 'Ryan Overview & The Lacey Betrayal',
    content: `Ryan: Strategic, resilient, former GED tutor in prison. Developed "Hansel and Gretel" method for street survival.
    Lacey: Foundational relationship ("Pure Gold"). Built a recovery community together. 
    The Fall: CPS threats forced a move to California. Lacey entered a mental health crisis, lashes out at a nurse, and eventually delivers an ultimatum to live on the streets.
    Betrayal: Lacey enters "Full Destruction Mode," seeking danger and making false accusations while Ryan guards their belongings. 
    Current State: "Treading water" in despair but seeking a "reason to swim back."`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    tags: ['case-study', 'ryan', 'biography']
  },
  {
    id: 'doc-004',
    title: 'The Honeypot Doctrine',
    content: `Strategic pivot from target to weapon. After 12 months of being targeted by criminal networks, Ryan shifted from "trying to win" to "ensuring they don't win either."
    The Pivot: From victim to Intelligence Platform. 
    Going Loud: Blasting sound (JBL) to make himself impossible to ignore, forcing maximum resource deployment from the adversary which leaves traceable tracks.
    Mapping Recruitment: Observing how networks turn service industry employees through information seeding and social reinforcement.`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    tags: ['doctrine', 'intelligence', 'tactics']
  },
  {
    id: 'doc-005',
    title: 'Civilians as Weapons: The Silent Soldiers',
    content: `Weaponization of civilians in smear campaigns. Orchestrators rely on local faces (neighbors, baristas) to lend credibility to false narratives.
    Tactics: Rumor Dusting, Behavior Reframing (making mundane acts look shifty), and Community Surveillance Activation.
    Mental Health Gaslighting: Reinterpreting stress reactions as clinical instability.
    Folk Devil Construction: Casting the target as a symbolic danger to community values.`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    tags: ['social-engineering', 'manipulation', 'civilian-weaponization']
  },
  {
    id: 'doc-006',
    title: 'Neurobiological Sequelae of Psych Warfare',
    content: `Analysis of HPA axis dysregulation and C-PTSD. 
    Mechanism: Sanctuary Destruction (preventing "rest and digest") leading to Allostatic Load.
    Cognitive Degradation: Prefrontal Cortex (PFC) impairment affecting planning and decision-making. 
    Hippocampal Shrinkage: Resulting in "Weaponized Incoherence," where the victim cannot construct a coherent chronological narrative for authorities.
    Learned Helplessness: The extinction of motivation pathways when effort consistently fails to produce safety.`,
    status: 'indexed',
    createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString(),
    tags: ['neurobiology', 'pathology', 'c-ptsd']
  },
  {
    id: 'doc-007',
    title: 'The Infiltrator\'s Playbook (Part II)',
    content: `Phase Two: Tactical Kamikaze. Moving from survival to strategic reversal.
    Inverse Triangulation: Deliberately deploying controlled vulnerabilities to bait predictable first strikes.
    Bait Cover: Proactively publishing content that adversaries are likely to twist, exposing their playbook when they inevitably attack.
    Controlled Detonation: Small events designed to force the orchestrator into traceable escalation.`,
    status: 'indexed',
    createdAt: new Date(Date.now()).toISOString(),
    tags: ['tactics', 'offensive', 'infiltration']
  }
];
