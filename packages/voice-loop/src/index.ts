/**
 * Voice loop: streaming STT, then Claude (streaming), then streaming TTS,
 * with barge-in, persona earcons and per-hop latency percentiles.
 *
 * Audio flows through PDK streams from @perspective/artifact-core only.
 * See CLAUDE.md §5.
 */
export {};
