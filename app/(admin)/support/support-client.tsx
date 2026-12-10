"use client";

import { Icon } from "@/components/icons";
import {
  Grid,
  Note,
  PageHeader,
  Pill,
  StatCard,
  Table,
  TableWrap,
  Tag,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { C } from "@/lib/colors";
import type { SupportPayload } from "@/lib/data/support";

const typeColor: Record<string, string> = {
  Feedback: C.purple,
  Bug: C.coral,
  Billing: C.amber,
};

export function SupportClient({ data }: { data: SupportPayload }) {
  return (
    <>
      <PageHeader
        title="Support"
        subtitle="Reports saved by app users"
        actions={
          <Pill>
            <Icon name="shield" size={15} style={{ color: C.teal }} />
            Received: <b>{data.kpis.received}</b>
          </Pill>
        }
      />

      <Grid columns={3} className="mb-3.5">
        <StatCard
          label="Received"
          value={data.kpis.received}
          detail="All saved reports"
        />
        <StatCard
          label="This week"
          value={data.kpis.thisWeek}
          detail="Received in the last 7 days"
        />
        <StatCard
          label="With attachments"
          value={data.kpis.withAttachments}
          detail="Attachment paths recorded"
        />
      </Grid>

      <TableWrap>
        <Table>
          <thead>
            <Tr>
              <Th>Type</Th>
              <Th>From</Th>
              <Th>Message</Th>
              <Th className="hide-m">When</Th>
              <Th>Status</Th>
            </Tr>
          </thead>
          <tbody>
            {data.messages.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <Tag color={typeColor[row.type] ?? C.blue}>{row.type}</Tag>
                </Td>
                <Td>
                  <b>{row.from_name}</b>
                </Td>
                <Td>
                  {row.message}
                  {row.has_attachment ? (
                    <Note>Attachment recorded</Note>
                  ) : null}
                </Td>
                <Td className="hide-m whitespace-nowrap">{row.when_label}</Td>
                <Td>
                  <Tag color={C.blue}>Received</Tag>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>

      <Note className="mt-3">
        <Icon name="lock" size={14} style={{ color: "#8D9AB0" }} />
        Reports are read-only here. The current database does not store reply
        or resolution status.
      </Note>
    </>
  );
}
