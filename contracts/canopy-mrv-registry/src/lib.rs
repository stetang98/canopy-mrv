#![no_std]

extern crate alloc;

use alloc::string::String;
use odra::prelude::*;

#[odra::odra_error]
pub enum CanopyError {
    EmptyProjectId = 1,
    EmptyProjectName = 2,
    EmptyRegion = 3,
    EmptyMethodology = 4,
    EmptyEvidenceHash = 5,
    EmptyReportHash = 6,
    ProjectAlreadyRegistered = 7,
    ProjectNotFound = 8,
    ScoreOutOfRange = 9,
    FrozenProjectCannotIssue = 10,
    IssueScoreBelowThreshold = 11,
    OwnerNotInitialized = 12,
    UnauthorizedCaller = 13,
    CreditsOverflow = 14,
    AssessmentCountOverflow = 15,
}

#[odra::odra_type]
pub enum Verdict {
    Issue,
    Review,
    Freeze,
}

#[odra::odra_type]
pub struct ProjectView {
    pub project_id: String,
    pub name: String,
    pub region: String,
    pub methodology: String,
    pub latest_evidence_hash: Option<String>,
    pub latest_report_hash: Option<String>,
    pub latest_score: Option<u8>,
    pub latest_verdict: Option<Verdict>,
    pub issued_credits: u64,
    pub frozen: bool,
    pub assessment_count: u64,
}

#[odra::odra_type]
pub struct AssessmentView {
    pub project_id: String,
    pub evidence_hash: String,
    pub report_hash: String,
    pub score: u8,
    pub verdict: Verdict,
    pub requested_credits: u64,
    pub issued_credits: u64,
    pub frozen: bool,
}

#[odra::module]
pub struct CanopyMrvRegistry {
    owner: Var<Address>,
    authorized_agent: Var<Address>,
    projects: Mapping<String, ProjectView>,
    latest_assessments: Mapping<String, AssessmentView>,
}

#[odra::module]
impl CanopyMrvRegistry {
    pub fn init(&mut self) {
        let caller = self.env().caller();
        self.owner.set(caller);
        self.authorized_agent.set(caller);
    }

    pub fn set_authorized_agent(&mut self, agent: Address) {
        self.assert_owner();
        self.authorized_agent.set(agent);
    }

    pub fn register_project(
        &mut self,
        project_id: String,
        name: String,
        region: String,
        methodology: String,
    ) {
        self.assert_authorized();
        self.assert_non_empty(project_id.as_str(), CanopyError::EmptyProjectId);
        self.assert_non_empty(name.as_str(), CanopyError::EmptyProjectName);
        self.assert_non_empty(region.as_str(), CanopyError::EmptyRegion);
        self.assert_non_empty(methodology.as_str(), CanopyError::EmptyMethodology);

        if self.projects.get(&project_id).is_some() {
            self.env().revert(CanopyError::ProjectAlreadyRegistered);
        }

        self.projects.set(
            &project_id,
            ProjectView {
                project_id: project_id.clone(),
                name,
                region,
                methodology,
                latest_evidence_hash: None,
                latest_report_hash: None,
                latest_score: None,
                latest_verdict: None,
                issued_credits: 0,
                frozen: false,
                assessment_count: 0,
            },
        );
    }

    pub fn submit_assessment(
        &mut self,
        project_id: String,
        evidence_hash: String,
        report_hash: String,
        score: u8,
        verdict: Verdict,
        requested_credits: u64,
    ) {
        self.assert_authorized();
        self.assert_non_empty(project_id.as_str(), CanopyError::EmptyProjectId);
        self.assert_non_empty(evidence_hash.as_str(), CanopyError::EmptyEvidenceHash);
        self.assert_non_empty(report_hash.as_str(), CanopyError::EmptyReportHash);

        if score > 100 {
            self.env().revert(CanopyError::ScoreOutOfRange);
        }

        let mut project = self
            .projects
            .get(&project_id)
            .unwrap_or_revert_with(&self.env(), CanopyError::ProjectNotFound);

        if project.frozen && verdict == Verdict::Issue {
            self.env().revert(CanopyError::FrozenProjectCannotIssue);
        }

        if verdict == Verdict::Issue && score < 75 {
            self.env().revert(CanopyError::IssueScoreBelowThreshold);
        }

        let issued = if verdict == Verdict::Issue {
            requested_credits
        } else {
            0
        };

        project.latest_evidence_hash = Some(evidence_hash.clone());
        project.latest_report_hash = Some(report_hash.clone());
        project.latest_score = Some(score);
        project.latest_verdict = Some(verdict.clone());
        project.issued_credits = project
            .issued_credits
            .checked_add(issued)
            .unwrap_or_revert_with(&self.env(), CanopyError::CreditsOverflow);
        project.frozen = project.frozen || verdict == Verdict::Freeze;
        project.assessment_count = project
            .assessment_count
            .checked_add(1)
            .unwrap_or_revert_with(&self.env(), CanopyError::AssessmentCountOverflow);

        self.latest_assessments.set(
            &project_id,
            AssessmentView {
                project_id: project_id.clone(),
                evidence_hash,
                report_hash,
                score,
                verdict,
                requested_credits,
                issued_credits: issued,
                frozen: project.frozen,
            },
        );
        self.projects.set(&project_id, project);
    }

    pub fn get_project(&self, project_id: String) -> Option<ProjectView> {
        self.projects.get(&project_id)
    }

    pub fn get_latest_assessment(&self, project_id: String) -> Option<AssessmentView> {
        self.latest_assessments.get(&project_id)
    }

    pub fn get_owner(&self) -> Address {
        self.owner
            .get_or_revert_with(CanopyError::OwnerNotInitialized)
    }

    pub fn get_authorized_agent(&self) -> Address {
        self.authorized_agent
            .get_or_revert_with(CanopyError::OwnerNotInitialized)
    }

    fn assert_owner(&self) {
        let caller = self.env().caller();
        let owner = self.get_owner();

        if caller != owner {
            self.env().revert(CanopyError::UnauthorizedCaller);
        }
    }

    fn assert_authorized(&self) {
        let caller = self.env().caller();
        let owner = self.get_owner();
        let authorized_agent = self.get_authorized_agent();

        if caller != owner && caller != authorized_agent {
            self.env().revert(CanopyError::UnauthorizedCaller);
        }
    }

    fn assert_non_empty(&self, value: &str, error: CanopyError) {
        if value.trim().is_empty() {
            self.env().revert(error);
        }
    }
}
