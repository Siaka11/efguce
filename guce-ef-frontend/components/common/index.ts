// Tous les composants common ont migré dans `@guce/ui/common`
// (RFC GUCE-009 lots B2 + B4). Ce barrel re-exporte la lib pour permettre
// une migration progressive des imports `@/components/common/...`
// sans réécrire chaque consommateur d'un coup.
//
// Nouveau code → préférer l'import direct `from '@guce/ui/common'`.
// Code existant → continue à marcher via ces re-exports.

export {
  // Lot B2 — primitives simples
  ActionBar,
  ActionButtons,
  ActiveChip,
  Conditional,
  ConfirmDialog,
  ConfirmLeaveDialog,
  ErrorBoundary,
  ExportBar,
  ExportButtons,
  FilterField,
  FormActions,
  FormCard,
  FormField,
  FormTabs,
  GuardedLink,
  PageHeader,
  ResultCount,
  SectionTag,
  SysInfo,
  TableSkeleton,
  // Lot B4 — composants complexes
  ResultsTable,
  SearchPanel,
  AutoSuggest,
  AttachmentDropzone,
  ChildEntitySection,
  useChildFormImperativeSubmit,
  WorkflowHistoryTab,
  WorkflowTimelineDialog,
} from '@guce/ui/common';

export type {
  ConfirmLeaveDialogProps,
  SystemInfoDto,
  // Lot B4
  ResultsTableProps,
  SearchPanelProps,
  AutoSuggestProps,
  Repository,
  SuggestionItemComponent,
  SuggestionItemComponentProps,
  OnSuggestionClick,
  AttachmentDropzoneProps,
  ChildItem,
  ChildItemMarkers,
  ChildViewMode,
  ChildFormRenderArgs,
  ChildFormSubmitHandle,
  ChildEntitySectionProps,
  WorkflowHistoryTabProps,
  WorkflowTimelineDialogProps,
  WorkflowHistoryEntry,
  WorkflowStatusDef,
} from '@guce/ui/common';
