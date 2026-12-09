package ci.guce.app.guceef.audit

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
