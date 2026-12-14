import React, { useMemo, useState } from "react";
import { Form } from "@/shared/ui/Form.jsx";
import { SegmentedControl } from "@/shared/ui/SegmentedControl.jsx";
import { UploadDropzone } from "@/shared/ui/UploadDropzone.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { FolderOpenIcon } from "@/shared/ui/icons.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { SOURCES } from "@/shared/lib/constants.js";
import { ParseRecordsPanel } from "../ParseRecordsPanel.jsx";
import { runUploadWaterfall } from "../../lib/upload-waterfall.js";
import { useI18n } from "@/shared/i18n/index.jsx";

export function UploadStep({ data, onUpload, onCommitParsed, onReparsed, onNext }) {
  const { t } = useI18n();
  const [progress, setProgress] = useState(null);
  const sourceOptions = useMemo(
    () =>
      Object.entries(SOURCES).map(([value, labelKey]) => ({
        value,
        label: t(labelKey),
      })),
    [t],
  );

  return (
    <section className="card upload-step">
      <Form
        className="upload-step-form"
        success=""
        onSave={async (form) => {
          setProgress({ copy: t("upload.preparing") });
          try {
            const result = await runUploadWaterfall({
              form,
              uploadOriginal: onUpload,
              commitParsed: onCommitParsed,
              onProgress: setProgress,
            });
            if (result.boostedCount > 0) {
              toast(t("upload.submitted"));
            } else if (result.parsedCount > 0) {
              toast(t("upload.parse_complete"));
            }
            // 上传/识别成功直接进入下一步（不再单独设「下一步」按钮）
            if (result.parsedCount + result.boostedCount > 0) {
              onNext();
            }
          } catch (requestError) {
            toast(requestError.message || t("upload.parse_failed"), "error");
            throw requestError;
          } finally {
            setProgress(null);
          }
        }}
      >
        <div className="field field-compact">
          <SegmentedControl
            name="source"
            prefix={(
              <span className="upload-source-prefix">
                <FolderOpenIcon size={17} />
                {t("upload.source_label")}
              </span>
            )}
            aria-label={t("upload.source_label")}
            defaultValue="other"
            options={sourceOptions}
          />
        </div>
        <UploadDropzone name="files" disabled={data.busy || Boolean(progress)} />
        {progress?.copy ? (
          <p className="muted" role="status" aria-live="polite">
            {progress.copy}
          </p>
        ) : null}
        <div className="form-footer">
          <div className="actions-end">
            <Button type="submit" disabled={data.busy || Boolean(progress)}>
              {t("upload.btn_start")}
            </Button>
          </div>
        </div>
      </Form>
      <ParseRecordsPanel data={data} onReparsed={onReparsed} />
    </section>
  );
}
