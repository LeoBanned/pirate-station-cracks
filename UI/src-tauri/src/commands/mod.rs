pub mod core_isolation;
pub mod defender;
pub mod dse;
pub mod kvc;
pub mod loader;
pub mod msi;
pub mod pipeline;
pub mod winver;

use serde::Serialize;

/// Status reported back to the UI per pipeline step.
///
/// `Pending` and `Running` are produced by the frontend (they represent
/// transient UI states), so the Rust side never constructs them — we still
/// keep them in the type for symmetry with the TypeScript `StepStatus`.
#[allow(dead_code)]
#[derive(Debug, Clone, Copy, Serialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum StepStatus {
    Pending,
    Running,
    Ok,
    Warn,
    Error,
    NotApplicable,
}

#[derive(Debug, Clone, Serialize)]
pub struct StepResult {
    pub status: StepStatus,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}

#[allow(dead_code)]
impl StepResult {
    pub fn ok(msg: impl Into<String>) -> Self {
        Self {
            status: StepStatus::Ok,
            message: msg.into(),
            detail: None,
        }
    }

    pub fn warn(msg: impl Into<String>) -> Self {
        Self {
            status: StepStatus::Warn,
            message: msg.into(),
            detail: None,
        }
    }

    pub fn error(msg: impl Into<String>) -> Self {
        Self {
            status: StepStatus::Error,
            message: msg.into(),
            detail: None,
        }
    }

    pub fn not_applicable(msg: impl Into<String>) -> Self {
        Self {
            status: StepStatus::NotApplicable,
            message: msg.into(),
            detail: None,
        }
    }

    pub fn with_detail(mut self, detail: impl Into<String>) -> Self {
        self.detail = Some(detail.into());
        self
    }
}

/// Cross-platform error returned to the UI.
#[derive(Debug, thiserror::Error, Serialize)]
pub enum CommandError {
    #[error("This action is only available on Windows.")]
    NotOnWindows,
    #[error("{0}")]
    Other(String),
}

impl From<std::io::Error> for CommandError {
    fn from(err: std::io::Error) -> Self {
        CommandError::Other(err.to_string())
    }
}

impl From<anyhow::Error> for CommandError {
    fn from(err: anyhow::Error) -> Self {
        CommandError::Other(err.to_string())
    }
}

pub type CommandResult<T> = Result<T, CommandError>;
